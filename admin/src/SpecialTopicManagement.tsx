import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  BarChart3,
  Building2,
  CheckCircle,
  ClipboardCheck,
  Copy,
  Download,
  Edit,
  FileQuestion,
  FileSpreadsheet,
  ListChecks,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  Upload,
  UserRoundX,
  XCircle,
} from 'lucide-react';

type ApiClient = <T>(path: string, options?: RequestInit) => Promise<T>;
type UserRole = 'ADMIN' | 'SUPER_ADMIN';
type TopicStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'ARCHIVED';

type Topic = {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  status: TopicStatus;
  version: number;
  order: number;
  allowRetake: boolean;
  timeLimitSeconds?: number | null;
  opensAt?: string | null;
  closesAt?: string | null;
  publishedAt?: string | null;
  closedAt?: string | null;
  _count: { questions: number; participants: number; attempts: number };
};

type QuestionOption = { id?: string; content: string; order?: number; isCorrect: boolean };
type QuestionDraft = {
  id?: string;
  content: string;
  points: number;
  order: number;
  explanation: string;
  options: QuestionOption[];
};

type Department = {
  id: string;
  code?: string | null;
  name: string;
  order: number;
  isActive: boolean;
  _count?: { participants: number };
};

type ImportInspection = {
  sheets: Array<{
    name: string;
    rowCount: number;
    columns: Array<{ index: number; header: string }>;
    sampleRows: Array<{ rowNumber: number; values: string[] }>;
  }>;
};

type ImportMapping = {
  sheetName: string;
  nameColumn: number;
  codeColumn?: number;
  orderColumn?: number;
  activeColumn?: number;
};

type ImportPreview = {
  summary: { total: number; create: number; update: number; unchanged: number; error: number };
  rows: Array<{
    rowNumber: number;
    code: string | null;
    name: string;
    order: number;
    isActive: boolean;
    status: 'CREATE' | 'UPDATE' | 'UNCHANGED' | 'ERROR';
    errors: string[];
  }>;
};

type ResultSummary = {
  participantCount: number;
  attemptCount: number;
  completedCount: number;
  expiredCount: number;
  averageScore: number;
  averageMaxScore: number;
  averageTimeTaken: number;
};

type AttemptResult = {
  id: string;
  score: number;
  maxScore: number;
  timeTaken: number;
  status: 'IN_PROGRESS' | 'SUBMITTED' | 'EXPIRED';
  startedAt: string;
  submittedAt?: string | null;
  duplicateParticipant: boolean;
  _count: { answers: number };
  participant: {
    id: string;
    fullName: string;
    departmentId: string;
    departmentNameSnapshot: string;
  };
  topic: { id: string; title: string; slug: string };
};

type ResultResponse = {
  items: AttemptResult[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

type Panel = 'topics' | 'questions' | 'departments' | 'results';

const emptyTopicForm = () => ({
  id: '',
  title: '',
  slug: '',
  description: '',
  order: 0,
  allowRetake: true,
  timeLimitMinutes: '',
  opensAt: '',
  closesAt: '',
});

const emptyDepartmentForm = () => ({ id: '', code: '', name: '', order: 0, isActive: true });

const createQuestionDraft = (order: number): QuestionDraft => ({
  id: `draft-${crypto.randomUUID()}`,
  content: '',
  points: 1,
  order,
  explanation: '',
  options: [
    { content: '', order: 0, isCorrect: true },
    { content: '', order: 1, isCorrect: false },
    { content: '', order: 2, isCorrect: false },
    { content: '', order: 3, isCorrect: false },
  ],
});

const toDateTimeInput = (value?: string | null) => {
  if (!value) return '';
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
};

const formatDateTime = (value?: string | null) =>
  value
    ? new Intl.DateTimeFormat('vi-VN', {
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(new Date(value))
    : 'Không đặt';

const statusLabel = (status: TopicStatus | AttemptResult['status']) =>
  ({
    DRAFT: 'Nháp',
    PUBLISHED: 'Đang xuất bản',
    CLOSED: 'Đã đóng',
    ARCHIVED: 'Lưu trữ',
    IN_PROGRESS: 'Đang làm',
    SUBMITTED: 'Đã nộp',
    EXPIRED: 'Hết giờ',
  })[status];

const normalizeHeader = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase();

const optionLabel = (index: number) => String.fromCharCode(65 + index);

export default function SpecialTopicManagement({
  api,
  apiUrl,
  role,
  showMessage,
}: {
  api: ApiClient;
  apiUrl: string;
  role: UserRole;
  showMessage: (message: string, tone?: 'info' | 'error') => void;
}) {
  const [panel, setPanel] = useState<Panel>('topics');
  const [topics, setTopics] = useState<Topic[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);
  const [topicForm, setTopicForm] = useState(emptyTopicForm);
  const [departmentForm, setDepartmentForm] = useState(emptyDepartmentForm);
  const [questionTopicId, setQuestionTopicId] = useState('');
  const [questions, setQuestions] = useState<QuestionDraft[]>([]);
  const [deletedQuestionIds, setDeletedQuestionIds] = useState<string[]>([]);
  const [resultTopicId, setResultTopicId] = useState('');
  const [resultDepartmentId, setResultDepartmentId] = useState('');
  const [resultStatus, setResultStatus] = useState('');
  const [resultSearch, setResultSearch] = useState('');
  const [results, setResults] = useState<ResultResponse>({
    items: [],
    pagination: { page: 1, limit: 25, total: 0, totalPages: 0 },
  });
  const [resultSummary, setResultSummary] = useState<ResultSummary | null>(null);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [inspection, setInspection] = useState<ImportInspection | null>(null);
  const [mapping, setMapping] = useState<ImportMapping | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const importErrorRef = useRef<HTMLDivElement>(null);

  const draftTopics = useMemo(() => topics.filter((topic) => topic.status === 'DRAFT'), [topics]);
  const selectedQuestionTopic = topics.find((topic) => topic.id === questionTopicId);
  const selectedImportSheet = inspection?.sheets.find((sheet) => sheet.name === mapping?.sheetName);

  const loadTopics = useCallback(async () => {
    const data = await api<Topic[]>('/api/admin/special-topics/topics');
    setTopics(data);
    setQuestionTopicId((current) =>
      current && data.some((topic) => topic.id === current && topic.status === 'DRAFT')
        ? current
        : data.find((topic) => topic.status === 'DRAFT')?.id || ''
    );
    setResultTopicId((current) =>
      current && data.some((topic) => topic.id === current) ? current : data[0]?.id || ''
    );
  }, [api]);

  const loadDepartments = useCallback(async () => {
    setDepartments(await api<Department[]>('/api/admin/special-topics/departments'));
  }, [api]);

  useEffect(() => {
    setLoading(true);
    Promise.all([loadTopics(), loadDepartments()])
      .catch((error) =>
        showMessage(
          error instanceof Error ? error.message : 'Không thể tải dữ liệu chuyên đề',
          'error'
        )
      )
      .finally(() => setLoading(false));
  }, [loadDepartments, loadTopics, showMessage]);

  const runAction = async (action: () => Promise<unknown>, success: string) => {
    setLoading(true);
    try {
      await action();
      showMessage(success);
      await Promise.all([loadTopics(), loadDepartments()]);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : 'Không thể thực hiện thao tác', 'error');
    } finally {
      setLoading(false);
    }
  };

  const submitTopic = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload = {
      title: topicForm.title,
      ...(topicForm.slug ? { slug: topicForm.slug } : {}),
      description: topicForm.description || null,
      order: topicForm.order,
      allowRetake: topicForm.allowRetake,
      timeLimitSeconds: topicForm.timeLimitMinutes ? Number(topicForm.timeLimitMinutes) * 60 : null,
      opensAt: topicForm.opensAt ? new Date(topicForm.opensAt).toISOString() : null,
      closesAt: topicForm.closesAt ? new Date(topicForm.closesAt).toISOString() : null,
    };
    await runAction(
      () =>
        api(
          topicForm.id
            ? `/api/admin/special-topics/topics/${topicForm.id}`
            : '/api/admin/special-topics/topics',
          { method: topicForm.id ? 'PATCH' : 'POST', body: JSON.stringify(payload) }
        ),
      topicForm.id ? 'Đã cập nhật chuyên đề' : 'Đã tạo chuyên đề'
    );
    setTopicForm(emptyTopicForm());
  };

  const editTopic = (topic: Topic) => {
    setTopicForm({
      id: topic.id,
      title: topic.title,
      slug: topic.slug,
      description: topic.description || '',
      order: topic.order,
      allowRetake: topic.allowRetake,
      timeLimitMinutes: topic.timeLimitSeconds ? String(topic.timeLimitSeconds / 60) : '',
      opensAt: toDateTimeInput(topic.opensAt),
      closesAt: toDateTimeInput(topic.closesAt),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const topicAction = async (
    topic: Topic,
    action: 'publish' | 'open' | 'close' | 'clone' | 'archive'
  ) => {
    const labels = {
      publish: ['xuất bản', 'Đã xuất bản chuyên đề'],
      open: ['mở ngay', 'Đã mở chuyên đề'],
      close: ['đóng', 'Đã đóng chuyên đề'],
      clone: ['nhân bản', 'Đã tạo bản nháp mới'],
      archive: ['lưu trữ', 'Đã lưu trữ chuyên đề'],
    } as const;
    if (!window.confirm(`Xác nhận ${labels[action][0]} chuyên đề “${topic.title}”?`)) return;
    const method = action === 'archive' ? 'DELETE' : 'POST';
    const suffix = action === 'archive' ? '' : `/${action}`;
    await runAction(
      () => api(`/api/admin/special-topics/topics/${topic.id}${suffix}`, { method }),
      labels[action][1]
    );
  };

  const loadQuestions = useCallback(async () => {
    if (!questionTopicId) {
      setQuestions([]);
      return;
    }
    setLoading(true);
    try {
      const data = await api<QuestionDraft[]>(
        `/api/admin/special-topics/topics/${questionTopicId}/questions`
      );
      setQuestions(
        data.length
          ? data.map((question, index) => ({
              ...question,
              order: question.order ?? index,
              explanation: question.explanation || '',
              options: question.options.map((option, optionIndex) => ({
                ...option,
                order: option.order ?? optionIndex,
              })),
            }))
          : [createQuestionDraft(0)]
      );
      setDeletedQuestionIds([]);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : 'Không thể tải câu hỏi', 'error');
    } finally {
      setLoading(false);
    }
  }, [api, questionTopicId, showMessage]);

  useEffect(() => {
    if (panel === 'questions') void loadQuestions();
  }, [loadQuestions, panel]);

  const updateQuestion = (index: number, updates: Partial<QuestionDraft>) =>
    setQuestions((current) =>
      current.map((question, questionIndex) =>
        questionIndex === index ? { ...question, ...updates } : question
      )
    );

  const updateOption = (
    questionIndex: number,
    optionIndex: number,
    updates: Partial<QuestionOption>
  ) =>
    setQuestions((current) =>
      current.map((question, index) =>
        index === questionIndex
          ? {
              ...question,
              options: question.options.map((option, currentOptionIndex) =>
                currentOptionIndex === optionIndex ? { ...option, ...updates } : option
              ),
            }
          : question
      )
    );

  const selectCorrectOption = (questionIndex: number, optionIndex: number) =>
    setQuestions((current) =>
      current.map((question, index) =>
        index === questionIndex
          ? {
              ...question,
              options: question.options.map((option, currentOptionIndex) => ({
                ...option,
                isCorrect: currentOptionIndex === optionIndex,
              })),
            }
          : question
      )
    );

  const removeQuestion = (index: number) => {
    const removed = questions[index];
    if (removed.id && !removed.id.startsWith('draft-')) {
      setDeletedQuestionIds((current) => [...current, removed.id!]);
    }
    const next = questions.filter((_, questionIndex) => questionIndex !== index);
    setQuestions(next.length ? next : [createQuestionDraft(0)]);
  };

  const saveQuestions = async () => {
    if (!questionTopicId) return;
    await runAction(
      () =>
        api(`/api/admin/special-topics/topics/${questionTopicId}/questions/batch`, {
          method: 'POST',
          body: JSON.stringify({
            questions: questions.map((question, index) => ({
              ...question,
              order: index,
              options: question.options.map((option, optionIndex) => ({
                ...option,
                order: optionIndex,
              })),
            })),
            deletedIds: deletedQuestionIds,
          }),
        }),
      'Đã lưu bộ câu hỏi'
    );
    await loadQuestions();
  };

  const submitDepartment = async (event: React.FormEvent) => {
    event.preventDefault();
    await runAction(
      () =>
        api(
          departmentForm.id
            ? `/api/admin/special-topics/departments/${departmentForm.id}`
            : '/api/admin/special-topics/departments',
          {
            method: departmentForm.id ? 'PATCH' : 'POST',
            body: JSON.stringify({
              code: departmentForm.code || null,
              name: departmentForm.name,
              order: departmentForm.order,
              isActive: departmentForm.isActive,
            }),
          }
        ),
      departmentForm.id ? 'Đã cập nhật đơn vị' : 'Đã thêm đơn vị'
    );
    setDepartmentForm(emptyDepartmentForm());
  };

  const editDepartment = (department: Department) =>
    setDepartmentForm({
      id: department.id,
      code: department.code || '',
      name: department.name,
      order: department.order,
      isActive: department.isActive,
    });

  const multipartRequest = async <T,>(
    path: string,
    file: File,
    importMapping?: ImportMapping
  ): Promise<T> => {
    const body = new FormData();
    body.append('file', file);
    if (importMapping) body.append('mapping', JSON.stringify(importMapping));
    const response = await fetch(`${apiUrl}${path}`, {
      method: 'POST',
      credentials: 'include',
      body,
    });
    const json = (await response.json()) as
      | { success: true; data: T }
      | { success: false; error: { message: string } };
    if (!response.ok || !json.success) {
      if (response.status === 401 || response.status === 403) {
        window.dispatchEvent(new Event('admin-session-invalid'));
      }
      throw new Error(json.success ? `HTTP ${response.status}` : json.error.message);
    }
    return json.data;
  };

  const inspectImport = async () => {
    if (!importFile) return;
    setLoading(true);
    try {
      const data = await multipartRequest<ImportInspection>(
        '/api/admin/special-topics/departments/import/inspect',
        importFile
      );
      setInspection(data);
      setPreview(null);
      const sheet = data.sheets[0];
      if (!sheet) throw new Error('Tệp không có sheet dữ liệu');
      const findColumn = (...keywords: string[]) =>
        sheet.columns.find((column) =>
          keywords.some((keyword) => normalizeHeader(column.header).includes(keyword))
        )?.index;
      setMapping({
        sheetName: sheet.name,
        nameColumn:
          findColumn('ten don vi', 'don vi', 'phong ban', 'ten') || sheet.columns[0]?.index || 1,
        codeColumn: findColumn('ma don vi', 'ma'),
        orderColumn: findColumn('thu tu', 'stt'),
        activeColumn: findColumn('trang thai', 'hoat dong'),
      });
      showMessage('Đã đọc cấu trúc tệp Excel. Hãy kiểm tra ánh xạ cột.');
    } catch (error) {
      showMessage(error instanceof Error ? error.message : 'Không thể đọc tệp Excel', 'error');
    } finally {
      setLoading(false);
    }
  };

  const previewImport = async () => {
    if (!importFile || !mapping) return;
    setLoading(true);
    try {
      const data = await multipartRequest<ImportPreview>(
        '/api/admin/special-topics/departments/import/preview',
        importFile,
        mapping
      );
      setPreview(data);
      if (data.summary.error > 0) {
        requestAnimationFrame(() => importErrorRef.current?.focus());
      }
    } catch (error) {
      showMessage(error instanceof Error ? error.message : 'Không thể xem trước dữ liệu', 'error');
    } finally {
      setLoading(false);
    }
  };

  const commitImport = async () => {
    if (!importFile || !mapping || !preview || preview.summary.error > 0) return;
    setLoading(true);
    try {
      await multipartRequest(
        '/api/admin/special-topics/departments/import/commit',
        importFile,
        mapping
      );
      showMessage('Đã nhập danh mục đơn vị từ Excel');
      setImportFile(null);
      setInspection(null);
      setMapping(null);
      setPreview(null);
      await loadDepartments();
    } catch (error) {
      showMessage(error instanceof Error ? error.message : 'Không thể nhập dữ liệu', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadResults = useCallback(
    async (page = 1) => {
      if (!resultTopicId) return;
      setLoading(true);
      try {
        const params = new URLSearchParams({
          topicId: resultTopicId,
          page: String(page),
          limit: '25',
        });
        if (resultDepartmentId) params.set('departmentId', resultDepartmentId);
        if (resultStatus) params.set('status', resultStatus);
        if (resultSearch.trim()) params.set('search', resultSearch.trim());
        const [items, summary] = await Promise.all([
          api<ResultResponse>(`/api/admin/special-topics/results?${params}`),
          api<ResultSummary>(`/api/admin/special-topics/results/summary?topicId=${resultTopicId}`),
        ]);
        setResults(items);
        setResultSummary(summary);
      } catch (error) {
        showMessage(error instanceof Error ? error.message : 'Không thể tải kết quả', 'error');
      } finally {
        setLoading(false);
      }
    },
    [api, resultDepartmentId, resultSearch, resultStatus, resultTopicId, showMessage]
  );

  useEffect(() => {
    if (panel === 'results' && resultTopicId) void loadResults(1);
  }, [loadResults, panel, resultTopicId]);

  const downloadResults = async (format: 'xlsx' | 'csv') => {
    if (!resultTopicId) return;
    const response = await fetch(
      `${apiUrl}/api/admin/special-topics/results/export?topicId=${resultTopicId}&format=${format}`,
      { credentials: 'include' }
    );
    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new Error(error?.error?.message || 'Không thể xuất dữ liệu');
    }
    const blob = await response.blob();
    const disposition = response.headers.get('content-disposition') || '';
    const fileName = disposition.match(/filename="([^"]+)"/)?.[1] || `ket-qua.${format}`;
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const participantAction = async (
    participant: AttemptResult['participant'],
    action: 'anonymize' | 'delete'
  ) => {
    const destructiveText =
      action === 'delete' ? 'xóa vĩnh viễn toàn bộ lượt làm' : 'ẩn danh người tham gia';
    if (!window.confirm(`Xác nhận ${destructiveText} “${participant.fullName}”?`)) return;
    await runAction(
      () =>
        api(
          action === 'delete'
            ? `/api/admin/special-topics/participants/${participant.id}/permanent`
            : `/api/admin/special-topics/participants/${participant.id}/anonymize`,
          { method: action === 'delete' ? 'DELETE' : 'POST' }
        ),
      action === 'delete' ? 'Đã xóa dữ liệu người tham gia' : 'Đã ẩn danh người tham gia'
    );
    await loadResults(results.pagination.page);
  };

  return (
    <section className="special-admin-shell" aria-busy={loading}>
      <div className="special-admin-tabs" role="tablist" aria-label="Quản lý câu hỏi chuyên đề">
        {(
          [
            ['topics', ClipboardCheck, 'Chuyên đề'],
            ['questions', ListChecks, 'Câu hỏi'],
            ['departments', Building2, 'Đơn vị'],
            ['results', BarChart3, 'Kết quả'],
          ] as const
        ).map(([value, Icon, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={panel === value}
            className={panel === value ? 'special-admin-tab active' : 'special-admin-tab'}
            onClick={() => setPanel(value)}
          >
            <Icon size={18} aria-hidden="true" /> {label}
          </button>
        ))}
      </div>

      {panel === 'topics' && (
        <div className="special-admin-grid">
          <form className="glass-card form-card stack-form" onSubmit={submitTopic}>
            <div className="section-heading tight">
              <div>
                <p className="eyebrow">Cấu hình</p>
                <h2>{topicForm.id ? 'Chỉnh sửa chuyên đề' : 'Tạo chuyên đề mới'}</h2>
              </div>
              {topicForm.id && (
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Hủy chỉnh sửa"
                  onClick={() => setTopicForm(emptyTopicForm())}
                >
                  <XCircle size={18} />
                </button>
              )}
            </div>
            <label>
              Tiêu đề *
              <input
                required
                maxLength={255}
                value={topicForm.title}
                onChange={(event) => setTopicForm({ ...topicForm, title: event.target.value })}
              />
            </label>
            <label>
              Slug
              <input
                maxLength={120}
                placeholder="Tự tạo nếu để trống"
                value={topicForm.slug}
                onChange={(event) =>
                  setTopicForm({ ...topicForm, slug: event.target.value.toLowerCase() })
                }
              />
            </label>
            <label>
              Mô tả
              <textarea
                maxLength={5000}
                value={topicForm.description}
                onChange={(event) =>
                  setTopicForm({ ...topicForm, description: event.target.value })
                }
              />
            </label>
            <div className="special-form-grid">
              <label>
                Thời gian (phút)
                <input
                  type="number"
                  min="0.5"
                  max="1440"
                  step="0.5"
                  value={topicForm.timeLimitMinutes}
                  onChange={(event) =>
                    setTopicForm({ ...topicForm, timeLimitMinutes: event.target.value })
                  }
                />
              </label>
              <label>
                Thứ tự
                <input
                  type="number"
                  min="0"
                  value={topicForm.order}
                  onChange={(event) =>
                    setTopicForm({ ...topicForm, order: Number(event.target.value) })
                  }
                />
              </label>
              <label>
                Mở lúc
                <input
                  type="datetime-local"
                  value={topicForm.opensAt}
                  onChange={(event) => setTopicForm({ ...topicForm, opensAt: event.target.value })}
                />
              </label>
              <label>
                Đóng lúc
                <input
                  type="datetime-local"
                  value={topicForm.closesAt}
                  onChange={(event) => setTopicForm({ ...topicForm, closesAt: event.target.value })}
                />
              </label>
            </div>
            <label className="special-checkbox">
              <input
                type="checkbox"
                checked={topicForm.allowRetake}
                onChange={(event) =>
                  setTopicForm({ ...topicForm, allowRetake: event.target.checked })
                }
              />
              <span>Cho phép người tham gia làm lại</span>
            </label>
            <button className="primary-button" type="submit" disabled={loading}>
              <Save size={18} /> {topicForm.id ? 'Lưu thay đổi' : 'Tạo chuyên đề'}
            </button>
          </form>

          <div className="glass-card table-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Danh sách</p>
                <h2>{topics.length} chuyên đề</h2>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Tải lại chuyên đề"
                onClick={() => void loadTopics()}
              >
                <RefreshCw size={18} />
              </button>
            </div>
            <div className="special-topic-list">
              {topics.map((topic) => (
                <article className="special-topic-item" key={topic.id}>
                  <div className="special-topic-item-main">
                    <div className="special-topic-title">
                      <strong>{topic.title}</strong>
                      <span className={`status-badge status-${topic.status.toLowerCase()}`}>
                        {statusLabel(topic.status)}
                      </span>
                    </div>
                    <p>{topic.description || 'Chưa có mô tả'}</p>
                    <small>
                      {topic._count.questions} câu · {topic._count.participants} người ·{' '}
                      {topic._count.attempts} lượt
                    </small>
                    <small>
                      Mở: {formatDateTime(topic.opensAt)} · Đóng: {formatDateTime(topic.closesAt)}
                    </small>
                  </div>
                  <div className="special-topic-actions">
                    {topic.status === 'DRAFT' && (
                      <>
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Sửa ${topic.title}`}
                          onClick={() => editTopic(topic)}
                        >
                          <Edit size={17} />
                        </button>
                        <button
                          type="button"
                          className="secondary-button compact"
                          onClick={() => void topicAction(topic, 'publish')}
                        >
                          <CheckCircle size={16} /> Xuất bản
                        </button>
                      </>
                    )}
                    {topic.status === 'PUBLISHED' && (
                      <>
                        {topic.opensAt && new Date(topic.opensAt).getTime() > Date.now() && (
                          <button
                            type="button"
                            className="secondary-button compact"
                            onClick={() => void topicAction(topic, 'open')}
                          >
                            <CheckCircle size={16} /> Mở ngay
                          </button>
                        )}
                        <button
                          type="button"
                          className="secondary-button compact"
                          onClick={() => void topicAction(topic, 'close')}
                        >
                          <XCircle size={16} /> Đóng
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`Nhân bản ${topic.title}`}
                      onClick={() => void topicAction(topic, 'clone')}
                    >
                      <Copy size={17} />
                    </button>
                    {topic.status !== 'PUBLISHED' && (
                      <button
                        type="button"
                        className="icon-button danger"
                        aria-label={`Lưu trữ ${topic.title}`}
                        onClick={() => void topicAction(topic, 'archive')}
                      >
                        <Archive size={17} />
                      </button>
                    )}
                  </div>
                </article>
              ))}
              {topics.length === 0 && (
                <p className="special-empty">
                  Chưa có chuyên đề. Tạo chuyên đề đầu tiên bằng biểu mẫu bên cạnh.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {panel === 'questions' && (
        <div className="special-question-panel">
          <div className="glass-card toolbar special-question-toolbar">
            <label>
              Chuyên đề nháp
              <select
                value={questionTopicId}
                onChange={(event) => setQuestionTopicId(event.target.value)}
              >
                <option value="">Chọn chuyên đề</option>
                {draftTopics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.title}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="secondary-button"
              disabled={!questionTopicId || loading}
              onClick={() =>
                setQuestions((current) => [...current, createQuestionDraft(current.length)])
              }
            >
              <Plus size={18} /> Thêm câu
            </button>
            <button
              type="button"
              className="primary-button"
              disabled={!questionTopicId || loading}
              onClick={() => void saveQuestions()}
            >
              <Save size={18} /> Lưu bộ câu hỏi
            </button>
          </div>
          {!selectedQuestionTopic ? (
            <p className="glass-card special-empty">Hãy tạo hoặc chọn một chuyên đề nháp.</p>
          ) : (
            <div className="special-question-list">
              {questions.map((question, questionIndex) => (
                <article
                  className="glass-card special-question-card"
                  key={question.id || `question-${questionIndex}`}
                >
                  <div className="section-heading tight">
                    <div>
                      <p className="eyebrow">Câu {questionIndex + 1}</p>
                      <h2>{question.content || 'Chưa nhập nội dung'}</h2>
                    </div>
                    <button
                      type="button"
                      className="icon-button danger"
                      aria-label={`Xóa câu ${questionIndex + 1}`}
                      onClick={() => removeQuestion(questionIndex)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                  <label>
                    Nội dung câu hỏi *
                    <textarea
                      value={question.content}
                      onChange={(event) =>
                        updateQuestion(questionIndex, { content: event.target.value })
                      }
                    />
                  </label>
                  <div className="special-form-grid">
                    <label>
                      Điểm
                      <input
                        type="number"
                        min="1"
                        max="1000"
                        value={question.points}
                        onChange={(event) =>
                          updateQuestion(questionIndex, { points: Number(event.target.value) })
                        }
                      />
                    </label>
                    <label>
                      Lời giải
                      <textarea
                        value={question.explanation}
                        onChange={(event) =>
                          updateQuestion(questionIndex, { explanation: event.target.value })
                        }
                      />
                    </label>
                  </div>
                  <fieldset className="special-options">
                    <legend>Đáp án — chọn đúng một đáp án đúng</legend>
                    {question.options.map((option, optionIndex) => (
                      <div className="special-option-row" key={`${question.id}-${optionIndex}`}>
                        <span>{optionLabel(optionIndex)}</span>
                        <input
                          aria-label={`Đáp án ${optionLabel(optionIndex)} câu ${questionIndex + 1}`}
                          value={option.content}
                          onChange={(event) =>
                            updateOption(questionIndex, optionIndex, {
                              content: event.target.value,
                            })
                          }
                        />
                        <label className="special-correct-choice">
                          <input
                            type="radio"
                            name={`correct-${question.id}`}
                            checked={option.isCorrect}
                            onChange={() => selectCorrectOption(questionIndex, optionIndex)}
                          />
                          <span>Đúng</span>
                        </label>
                        <button
                          type="button"
                          className="icon-button danger"
                          disabled={question.options.length <= 2}
                          aria-label={`Xóa đáp án ${optionLabel(optionIndex)}`}
                          onClick={() =>
                            updateQuestion(questionIndex, {
                              options: question.options
                                .filter((_, index) => index !== optionIndex)
                                .map((item, index) => ({
                                  ...item,
                                  order: index,
                                  isCorrect:
                                    item.isCorrect ||
                                    (index === 0 &&
                                      !question.options
                                        .filter((_, sourceIndex) => sourceIndex !== optionIndex)
                                        .some((candidate) => candidate.isCorrect)),
                                })),
                            })
                          }
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </fieldset>
                  <button
                    type="button"
                    className="secondary-button compact"
                    disabled={question.options.length >= 10}
                    onClick={() =>
                      updateQuestion(questionIndex, {
                        options: [
                          ...question.options,
                          { content: '', order: question.options.length, isCorrect: false },
                        ],
                      })
                    }
                  >
                    <Plus size={16} /> Thêm đáp án {optionLabel(question.options.length)}
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {panel === 'departments' && (
        <div className="special-admin-grid">
          <div className="special-admin-stack">
            <form className="glass-card form-card stack-form" onSubmit={submitDepartment}>
              <div className="section-heading tight">
                <div>
                  <p className="eyebrow">Danh mục</p>
                  <h2>{departmentForm.id ? 'Chỉnh sửa đơn vị' : 'Thêm đơn vị'}</h2>
                </div>
              </div>
              <div className="special-form-grid">
                <label>
                  Mã đơn vị
                  <input
                    maxLength={50}
                    value={departmentForm.code}
                    onChange={(event) =>
                      setDepartmentForm({ ...departmentForm, code: event.target.value })
                    }
                  />
                </label>
                <label>
                  Thứ tự
                  <input
                    type="number"
                    min="0"
                    value={departmentForm.order}
                    onChange={(event) =>
                      setDepartmentForm({ ...departmentForm, order: Number(event.target.value) })
                    }
                  />
                </label>
              </div>
              <label>
                Tên đơn vị *
                <input
                  required
                  maxLength={255}
                  value={departmentForm.name}
                  onChange={(event) =>
                    setDepartmentForm({ ...departmentForm, name: event.target.value })
                  }
                />
              </label>
              <label className="special-checkbox">
                <input
                  type="checkbox"
                  checked={departmentForm.isActive}
                  onChange={(event) =>
                    setDepartmentForm({ ...departmentForm, isActive: event.target.checked })
                  }
                />
                <span>Đang hoạt động</span>
              </label>
              <div className="special-inline-actions">
                <button className="primary-button" type="submit">
                  <Save size={18} /> Lưu đơn vị
                </button>
                {departmentForm.id && (
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setDepartmentForm(emptyDepartmentForm())}
                  >
                    Hủy
                  </button>
                )}
              </div>
            </form>

            <div className="glass-card form-card special-import-card">
              <div className="section-heading tight">
                <div>
                  <p className="eyebrow">Nhập dữ liệu</p>
                  <h2>Nhập danh sách Excel</h2>
                </div>
                <FileSpreadsheet size={24} />
              </div>
              <label>
                Tệp .xlsx tối đa 5 MB
                <input
                  type="file"
                  accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                  onChange={(event) => {
                    setImportFile(event.target.files?.[0] || null);
                    setInspection(null);
                    setMapping(null);
                    setPreview(null);
                  }}
                />
              </label>
              <button
                type="button"
                className="secondary-button"
                disabled={!importFile || loading}
                onClick={() => void inspectImport()}
              >
                <Upload size={18} /> Kiểm tra tệp
              </button>
              {inspection && mapping && selectedImportSheet && (
                <div className="special-import-mapping">
                  <label>
                    Sheet
                    <select
                      value={mapping.sheetName}
                      onChange={(event) => {
                        const sheetName = event.target.value;
                        const sheet = inspection.sheets.find((item) => item.name === sheetName)!;
                        setMapping({ sheetName, nameColumn: sheet.columns[0]?.index || 1 });
                        setPreview(null);
                      }}
                    >
                      {inspection.sheets.map((sheet) => (
                        <option key={sheet.name} value={sheet.name}>
                          {sheet.name} ({sheet.rowCount} dòng)
                        </option>
                      ))}
                    </select>
                  </label>
                  {(
                    [
                      ['nameColumn', 'Cột tên đơn vị *'],
                      ['codeColumn', 'Cột mã đơn vị'],
                      ['orderColumn', 'Cột thứ tự'],
                      ['activeColumn', 'Cột trạng thái'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key}>
                      {label}
                      <select
                        value={mapping[key] || ''}
                        onChange={(event) =>
                          setMapping({
                            ...mapping,
                            [key]: event.target.value ? Number(event.target.value) : undefined,
                          })
                        }
                      >
                        <option value="">Không sử dụng</option>
                        {selectedImportSheet.columns.map((column) => (
                          <option key={column.index} value={column.index}>
                            {column.header}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              )}
              {inspection && selectedImportSheet && (
                <div className="special-sample">
                  <strong>Xem trước 5 dòng đầu</strong>
                  {selectedImportSheet.sampleRows.map((row) => (
                    <div key={row.rowNumber}>
                      <span>Dòng {row.rowNumber}</span>
                      <code>{row.values.join(' | ')}</code>
                    </div>
                  ))}
                </div>
              )}
              {mapping && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => void previewImport()}
                  disabled={loading}
                >
                  <Search size={18} /> Xem trước thay đổi
                </button>
              )}
              {preview && (
                <div
                  className="special-import-summary"
                  ref={importErrorRef}
                  tabIndex={-1}
                  role={preview.summary.error ? 'alert' : 'status'}
                >
                  <span>
                    Tổng <strong>{preview.summary.total}</strong>
                  </span>
                  <span>
                    Thêm <strong>{preview.summary.create}</strong>
                  </span>
                  <span>
                    Cập nhật <strong>{preview.summary.update}</strong>
                  </span>
                  <span>
                    Không đổi <strong>{preview.summary.unchanged}</strong>
                  </span>
                  <span className={preview.summary.error ? 'has-error' : ''}>
                    Lỗi <strong>{preview.summary.error}</strong>
                  </span>
                </div>
              )}
              {preview && (
                <div className="special-preview-list">
                  {preview.rows.slice(0, 100).map((row) => (
                    <div
                      className={`special-preview-row status-${row.status.toLowerCase()}`}
                      key={row.rowNumber}
                    >
                      <span>Dòng {row.rowNumber}</span>
                      <strong>{row.name || '(trống)'}</strong>
                      <small>
                        {row.code || 'Không mã'} · {row.status}
                      </small>
                      {row.errors.map((error) => (
                        <em key={error}>{error}</em>
                      ))}
                    </div>
                  ))}
                  {preview.rows.length > 100 && (
                    <p>
                      Chỉ hiển thị 100/{preview.rows.length} dòng; toàn bộ dòng vẫn được kiểm tra
                      khi nhập.
                    </p>
                  )}
                </div>
              )}
              {preview && (
                <button
                  type="button"
                  className="primary-button"
                  disabled={loading || preview.summary.error > 0}
                  onClick={() => void commitImport()}
                >
                  <FileSpreadsheet size={18} /> Xác nhận nhập dữ liệu
                </button>
              )}
            </div>
          </div>

          <div className="glass-card table-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Danh sách</p>
                <h2>{departments.length} đơn vị</h2>
              </div>
            </div>
            <div className="special-department-list">
              {departments.map((department) => (
                <div className="special-department-row" key={department.id}>
                  <div>
                    <strong>{department.name}</strong>
                    <small>
                      {department.code || 'Không mã'} · {department._count?.participants || 0} người
                      tham gia
                    </small>
                  </div>
                  <span
                    className={`status-badge ${department.isActive ? 'status-published' : 'status-closed'}`}
                  >
                    {department.isActive ? 'Hoạt động' : 'Ngừng dùng'}
                  </span>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`Sửa ${department.name}`}
                      onClick={() => editDepartment(department)}
                    >
                      <Edit size={17} />
                    </button>
                    {department.isActive && (
                      <button
                        type="button"
                        className="icon-button danger"
                        aria-label={`Ngừng sử dụng ${department.name}`}
                        onClick={() => {
                          if (window.confirm(`Ngừng sử dụng “${department.name}”?`))
                            void runAction(
                              () =>
                                api(`/api/admin/special-topics/departments/${department.id}`, {
                                  method: 'DELETE',
                                }),
                              'Đã ngừng sử dụng đơn vị'
                            );
                        }}
                      >
                        <Archive size={17} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {panel === 'results' && (
        <div className="special-admin-stack">
          <div className="glass-card toolbar special-result-filters">
            <label>
              Chuyên đề
              <select
                value={resultTopicId}
                onChange={(event) => setResultTopicId(event.target.value)}
              >
                <option value="">Chọn chuyên đề</option>
                {topics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Đơn vị
              <select
                value={resultDepartmentId}
                onChange={(event) => setResultDepartmentId(event.target.value)}
              >
                <option value="">Tất cả đơn vị</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Trạng thái
              <select
                value={resultStatus}
                onChange={(event) => setResultStatus(event.target.value)}
              >
                <option value="">Tất cả</option>
                <option value="IN_PROGRESS">Đang làm</option>
                <option value="SUBMITTED">Đã nộp</option>
                <option value="EXPIRED">Hết giờ</option>
              </select>
            </label>
            <label>
              Tìm họ tên
              <input
                value={resultSearch}
                onChange={(event) => setResultSearch(event.target.value)}
              />
            </label>
            <button
              type="button"
              className="primary-button"
              disabled={!resultTopicId || loading}
              onClick={() => void loadResults(1)}
            >
              <Search size={18} /> Lọc
            </button>
          </div>
          {resultSummary && (
            <div className="stats-grid">
              <div className="glass-card stat-card accent-blue">
                <span>Người tham gia</span>
                <strong>{resultSummary.participantCount}</strong>
              </div>
              <div className="glass-card stat-card accent-green">
                <span>Tổng lượt</span>
                <strong>{resultSummary.attemptCount}</strong>
              </div>
              <div className="glass-card stat-card accent-purple">
                <span>Đã nộp</span>
                <strong>{resultSummary.completedCount}</strong>
              </div>
              <div className="glass-card stat-card accent-orange">
                <span>Điểm trung bình</span>
                <strong>{resultSummary.averageScore.toFixed(1)}</strong>
              </div>
            </div>
          )}
          <div className="glass-card table-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Kết quả</p>
                <h2>{results.pagination.total} lượt làm</h2>
              </div>
              <div className="special-inline-actions">
                <button
                  type="button"
                  className="secondary-button compact"
                  onClick={() =>
                    void downloadResults('xlsx').catch((error) =>
                      showMessage(error.message, 'error')
                    )
                  }
                >
                  <Download size={16} /> Excel
                </button>
                <button
                  type="button"
                  className="secondary-button compact"
                  onClick={() =>
                    void downloadResults('csv').catch((error) =>
                      showMessage(error.message, 'error')
                    )
                  }
                >
                  <Download size={16} /> CSV
                </button>
              </div>
            </div>
            <div className="special-result-table">
              <div className="special-result-row special-result-head">
                <span>Người tham gia</span>
                <span>Điểm</span>
                <span>Trạng thái</span>
                <span>Thời gian</span>
                <span>Thao tác</span>
              </div>
              {results.items.map((item) => (
                <div className="special-result-row" key={item.id}>
                  <div>
                    <strong>{item.participant.fullName}</strong>
                    <small>{item.participant.departmentNameSnapshot}</small>
                    {item.duplicateParticipant && <em>Trùng tên/đơn vị hoặc có nhiều lượt</em>}
                  </div>
                  <span>
                    <strong>
                      {item.score}/{item.maxScore}
                    </strong>
                    <small>{item._count.answers} câu</small>
                  </span>
                  <span className={`status-badge status-${item.status.toLowerCase()}`}>
                    {statusLabel(item.status)}
                  </span>
                  <span>
                    {item.timeTaken} giây<small>{formatDateTime(item.submittedAt)}</small>
                  </span>
                  <div className="row-actions">
                    {role === 'SUPER_ADMIN' ? (
                      <>
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Ẩn danh ${item.participant.fullName}`}
                          onClick={() => void participantAction(item.participant, 'anonymize')}
                        >
                          <UserRoundX size={17} />
                        </button>
                        <button
                          type="button"
                          className="icon-button danger"
                          aria-label={`Xóa ${item.participant.fullName}`}
                          onClick={() => void participantAction(item.participant, 'delete')}
                        >
                          <Trash2 size={17} />
                        </button>
                      </>
                    ) : (
                      <small>Chỉ xem</small>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="table-footer">
              <span>
                Trang {results.pagination.page}/{Math.max(1, results.pagination.totalPages)}
              </span>
              <div className="special-inline-actions">
                <button
                  type="button"
                  className="secondary-button compact"
                  disabled={results.pagination.page <= 1}
                  onClick={() => void loadResults(results.pagination.page - 1)}
                >
                  Trước
                </button>
                <button
                  type="button"
                  className="secondary-button compact"
                  disabled={results.pagination.page >= results.pagination.totalPages}
                  onClick={() => void loadResults(results.pagination.page + 1)}
                >
                  Sau
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
