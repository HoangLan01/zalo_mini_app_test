import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import SpecialTopicManagement from './SpecialTopicManagement';

const createApi = () =>
  vi.fn(async (path: string, options?: RequestInit) => {
    if (path === '/api/admin/special-topics/topics' && !options) return [];
    if (path === '/api/admin/special-topics/departments' && !options) return [];
    if (path === '/api/admin/special-topics/topics' && options?.method === 'POST') {
      return { id: 'topic-1' };
    }
    return [];
  });

describe('SpecialTopicManagement', () => {
  it('shows four stable management tabs and loads initial data', async () => {
    const api = createApi();
    render(
      <SpecialTopicManagement
        api={api as any}
        apiUrl="http://localhost:3001"
        role="ADMIN"
        showMessage={vi.fn()}
      />
    );

    expect(screen.getByRole('tab', { name: 'Chuyên đề' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Câu hỏi' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Đơn vị' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Kết quả' })).toBeInTheDocument();
    await waitFor(() => {
      expect(api).toHaveBeenCalledWith('/api/admin/special-topics/topics');
      expect(api).toHaveBeenCalledWith('/api/admin/special-topics/departments');
    });
  });

  it('creates a draft topic through the Admin API', async () => {
    const api = createApi();
    const showMessage = vi.fn();
    render(
      <SpecialTopicManagement
        api={api as any}
        apiUrl="http://localhost:3001"
        role="ADMIN"
        showMessage={showMessage}
      />
    );
    await waitFor(() => expect(api).toHaveBeenCalledTimes(2));

    fireEvent.change(screen.getByLabelText('Tiêu đề *'), {
      target: { value: 'Chuyên đề thử nghiệm' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Tạo chuyên đề' }));

    await waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        '/api/admin/special-topics/topics',
        expect.objectContaining({ method: 'POST' })
      )
    );
    expect(showMessage).toHaveBeenCalledWith('Đã tạo chuyên đề');
  });

  it('exposes the Excel inspect workflow only in the department tab', async () => {
    render(
      <SpecialTopicManagement
        api={createApi() as any}
        apiUrl="http://localhost:3001"
        role="SUPER_ADMIN"
        showMessage={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Đơn vị' }));
    expect(screen.getByLabelText('Tệp .xlsx tối đa 5 MB')).toHaveAttribute(
      'accept',
      expect.stringContaining('.xlsx')
    );
    expect(screen.getByRole('button', { name: 'Kiểm tra tệp' })).toBeDisabled();
  });
});
