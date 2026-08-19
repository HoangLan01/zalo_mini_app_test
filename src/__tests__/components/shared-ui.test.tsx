import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PageHeader from '@/components/PageHeader';
import {
  AccordionGroup,
  AppButton,
  Modal,
  SegmentedControl,
  SelectField,
  TextAreaField,
  TextField,
} from '@/components/ui';

describe('shared UI controls', () => {
  it('gives the page header back action an accessible name', () => {
    const onBack = vi.fn();
    render(<PageHeader title="Chi tiết phản ánh" onBack={onBack} />);

    fireEvent.click(screen.getByRole('button', { name: 'Quay lại' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('disables a loading button and preserves an accessible loading label', () => {
    const onClick = vi.fn();
    render(
      <AppButton loading onClick={onClick}>
        Gửi phản ánh
      </AppButton>
    );

    const button = screen.getByRole('button', { name: 'Đang xử lý' });
    expect(button.hasAttribute('disabled')).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('connects labels, helper text and errors to form controls', () => {
    render(
      <>
        <TextField label="Họ và tên" helperText="Nhập tên trên giấy tờ" />
        <TextAreaField label="Nội dung" error="Vui lòng nhập nội dung" />
        <SelectField label="Lĩnh vực" defaultValue="">
          <option value="">Chọn lĩnh vực</option>
          <option value="civil">Hộ tịch</option>
        </SelectField>
      </>
    );

    const input = screen.getByRole('textbox', { name: 'Họ và tên' });
    const textarea = screen.getByRole('textbox', { name: 'Nội dung' });
    expect(input.getAttribute('aria-describedby')).toBeTruthy();
    expect(textarea.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toContain('Vui lòng nhập nội dung');
    expect(screen.getByRole('combobox', { name: 'Lĩnh vực' })).toBeTruthy();
  });

  it('announces and toggles accordion expanded state', () => {
    const Example = () => {
      const [expandedIds, setExpandedIds] = useState<string[]>([]);
      return (
        <AccordionGroup
          label="Nhóm tiện ích"
          items={[{ id: 'public-service', title: 'Dịch vụ công', content: 'Nội dung nhóm' }]}
          expandedIds={expandedIds}
          onToggle={(id) => setExpandedIds((current) => (current.includes(id) ? [] : [id]))}
        />
      );
    };

    render(<Example />);
    const trigger = screen.getByRole('button', { name: 'Dịch vụ công' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('region', { name: 'Dịch vụ công' }).textContent).toContain(
      'Nội dung nhóm'
    );
  });

  it('exposes segmented selection and respects disabled options', () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        label="Trạng thái"
        value="all"
        onChange={onChange}
        options={[
          { value: 'all', label: 'Tất cả' },
          { value: 'closed', label: 'Đã đóng', disabled: true },
        ]}
      />
    );

    expect(screen.getByRole('button', { name: 'Tất cả' }).getAttribute('aria-pressed')).toBe(
      'true'
    );
    const disabledOption = screen.getByRole('button', { name: 'Đã đóng' });
    fireEvent.click(disabledOption);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('focuses the modal close control and closes on Escape', () => {
    const onClose = vi.fn();
    render(
      <Modal open title="Xác nhận" onClose={onClose}>
        Nội dung xác nhận
      </Modal>
    );

    const dialog = screen.getByRole('dialog', { name: 'Xác nhận' });
    const closeButton = screen.getByRole('button', { name: 'Đóng' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(document.activeElement).toBe(closeButton);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
