import { StudioIcon } from '../../components/StudioIcon.jsx';
import { DeskSearch } from '../../components/DeskSearch.jsx';
import { searchable } from '../../utils/searchable.js';
import { useListFilters } from '../../hooks/useListFilters.jsx';
import { useState } from 'react';
import { ApiError } from '../../api/client.js';
import { createAdmin, setAdminActive } from '../../api/superadmin.js';
import { AsyncState } from '../../components/AsyncState.jsx';
import { FormField } from '../../components/FormField.jsx';
import { Layout } from '../../components/Layout.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { formatDateTime } from '../../constants/status.js';
import { useFetch } from '../../hooks/useFetch.js';
import { useForm } from '../../hooks/useForm.js';
import '../../styles/superadmin.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INITIAL_CREATE_FORM = { name: '', email: '', password: '' };

function validateCreateAdmin(values) {
  const errors = {};
  const name = (values.name || '').trim();
  const email = (values.email || '').trim().toLowerCase();
  const password = values.password || '';

  if (name.length < 2 || name.length > 80) {
    errors.name = 'Tên từ 2 đến 80 ký tự';
  }

  if (!email) {
    errors.email = 'Vui lòng nhập email';
  } else if (email.length > 120) {
    errors.email = 'Email tối đa 120 ký tự';
  } else if (!EMAIL_RE.test(email)) {
    errors.email = 'Email không đúng định dạng';
  }

  if (!password) {
    errors.password = 'Vui lòng nhập mật khẩu';
  } else if (password.length < 8) {
    errors.password = 'Mật khẩu ít nhất 8 ký tự';
  } else if (password.length > 100) {
    errors.password = 'Mật khẩu tối đa 100 ký tự';
  }

  return errors;
}

export function SuperadminAdminsPage() {
  const { data, error, loading, reload, setData } = useFetch('/api/admins');
  const admins = data?.admins || [];

  const { query, setQuery, filter, setFilter } = useListFilters();
  const term = searchable(query);
  const matches = admins.filter((admin) => searchable([admin.name, admin.email].join(' ')).includes(term));
  const activeCount = matches.filter((admin) => admin.active !== false).length;
  const visible = matches.filter((admin) => !filter || (filter === 'active') === (admin.active !== false));
  const [busyAdminId, setBusyAdminId] = useState(null);
  const [toggleError, setToggleError] = useState('');
  const [toggleMessage, setToggleMessage] = useState('');
  const [createMessage, setCreateMessage] = useState('');

  const createForm = useForm({
    initial: INITIAL_CREATE_FORM,
    validate: validateCreateAdmin,
    onSubmit: async (values, { setServerErrors, reset }) => {
      setCreateMessage('');
      try {
        const res = await createAdmin({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
        });
        setData((prev) => ({
          ...prev,
          admins: [...(prev?.admins || []), res.admin],
        }));
        reset(INITIAL_CREATE_FORM);
        setCreateMessage('Đã tạo tài khoản Admin mới');
      } catch (err) {
        if (err instanceof ApiError && err.status === 409 && err.fields && Object.keys(err.fields).length > 0) {
          setServerErrors(err.fields);
          return;
        }
        throw err;
      }
    },
  });

  const handleFieldChange = (event) => {
    setCreateMessage('');
    createForm.handleChange(event);
  };

  const handleToggleActive = async (admin) => {
    if (busyAdminId) return;
    setBusyAdminId(admin.id);
    setToggleError('');
    setToggleMessage('');
    try {
      const nextActive = admin.active === false;
      const res = await setAdminActive(admin.id, nextActive);
      const updated = res.admin;
      setData((prev) => ({
        ...prev,
        admins: (prev?.admins || []).map((item) => (item.id === updated.id ? updated : item)),
      }));
      setToggleMessage(updated.active ? `Đã mở khóa tài khoản ${updated.name}.` : `Đã khóa tài khoản ${updated.name}.`);
    } catch (err) {
      setToggleError(err?.message || 'Không thể cập nhật trạng thái Admin.');
    } finally {
      setBusyAdminId(null);
    }
  };

  return (
    <Layout mainClassName="section-shell page-main role-desk superadmin-desk">
      <section className="superadmin-page" aria-labelledby="superadmin-admins-heading">
        <header className="superadmin-header">
          <p className="section-eyebrow">Quản trị hệ thống</p>
          <h1 id="superadmin-admins-heading">Tài khoản Admin</h1>
        </header>

        <div className="superadmin-layout">
          <section className="superadmin-panel" aria-labelledby="admins-list-heading">
            <div className="role-title">
              <h2 id="admins-list-heading">Danh sách tài khoản</h2>
              <DeskSearch label="Tìm tên hoặc email" value={query} onChange={setQuery} />
            </div>
            {data && !loading && !error && (
              <div className="account-filters" role="group" aria-label="Lọc tài khoản">
                {[
                  ['', 'Tất cả', matches.length],
                  ['active', 'Đang hoạt động', activeCount],
                  ['locked', 'Đã khóa', matches.length - activeCount],
                ].map(([key, label, count]) => (
                  <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>
                    {label} ({count})
                  </button>
                ))}
              </div>
            )}

            {toggleError && (
              <p className="form-alert" role="alert">
                {toggleError}
              </p>
            )}

            {toggleMessage && (
              <p className="form-success" role="status">
                {toggleMessage}
              </p>
            )}

            <AsyncState
              loading={loading}
              error={error}
              onRetry={reload}
              isEmpty={visible.length === 0}
              emptyMessage={
                admins.length
                  ? 'Không có tài khoản phù hợp. Thử từ khóa hoặc trạng thái khác.'
                  : 'Chưa có tài khoản Admin nào.'
              }
            >
              <table className="admins-table">
                <caption className="sr-only">Danh sách tài khoản Admin</caption>
                <thead>
                  <tr>
                    <th scope="col">Họ tên</th>
                    <th scope="col">E-mail</th>
                    <th scope="col">Ngày tạo</th>
                    <th scope="col">Trạng thái</th>
                    <th scope="col">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((admin) => {
                    const isActive = admin.active !== false;
                    const isBusy = busyAdminId === admin.id;
                    return (
                      <tr key={admin.id}>
                        <td data-label="Họ tên">{admin.name}</td>
                        <td data-label="E-mail">{admin.email}</td>
                        <td data-label="Ngày tạo">{formatDateTime(admin.createdAt)}</td>
                        <td data-label="Trạng thái">
                          <StatusBadge
                            label={isActive ? 'Đang hoạt động' : 'Đã khóa'}
                            tone={isActive ? 'success' : 'danger'}
                          />
                        </td>
                        <td data-label="Thao tác">
                          <button
                            type="button"
                            className={`button ${isActive ? 'button-outline' : 'button-dark'}`}
                            aria-label={`${isBusy ? 'Đang xử lý' : isActive ? 'Khóa' : 'Mở khóa'} tài khoản ${admin.name}`}
                            disabled={isBusy}
                            onClick={() => handleToggleActive(admin)}
                          >
                            {isBusy ? 'Đang xử lý…' : isActive ? 'Khóa' : 'Mở khóa'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </AsyncState>
          </section>

          <section className="superadmin-panel" aria-labelledby="create-admin-heading">
            <h2 id="create-admin-heading">
              <StudioIcon name="plus" /> Tạo Admin
            </h2>

            <form onSubmit={createForm.handleSubmit} noValidate>
              <FormField
                name="name"
                label="Họ tên"
                required
                value={createForm.values.name}
                error={createForm.errors.name}
                onChange={handleFieldChange}
                hint="Từ 2 đến 80 ký tự."
                inputProps={{ maxLength: 80, autoComplete: 'name' }}
              />

              <FormField
                name="email"
                label="E-mail"
                type="email"
                required
                value={createForm.values.email}
                error={createForm.errors.email}
                onChange={handleFieldChange}
                inputProps={{ maxLength: 120, autoComplete: 'email' }}
              />

              <FormField
                name="password"
                label="Mật khẩu"
                type="password"
                required
                value={createForm.values.password}
                error={createForm.errors.password}
                onChange={handleFieldChange}
                hint="Ít nhất 8 ký tự, tối đa 100 ký tự."
                inputProps={{ maxLength: 100, autoComplete: 'new-password' }}
              />

              {createForm.submitError && (
                <p className="form-alert" role="alert">
                  {createForm.submitError}
                </p>
              )}

              {createMessage && (
                <p className="form-success" role="status">
                  {createMessage}
                </p>
              )}

              <div className="superadmin-form-actions">
                <button type="submit" className="button button-dark" disabled={createForm.submitting}>
                  {createForm.submitting ? 'Đang tạo…' : 'Tạo Admin'}
                </button>
              </div>
            </form>
          </section>
        </div>
      </section>
    </Layout>
  );
}
