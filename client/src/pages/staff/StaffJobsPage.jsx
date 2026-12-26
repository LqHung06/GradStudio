import { StudioIcon } from '../../components/StudioIcon.jsx';
import { DeskSearch } from '../../components/DeskSearch.jsx';
import { searchable } from '../../utils/searchable.js';
import { useListFilters } from '../../hooks/useListFilters.jsx';
import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AsyncState } from '../../components/AsyncState.jsx';
import { Layout } from '../../components/Layout.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { formatDate, getStatusLabel, JOB_KIND, JOB_STATUS } from '../../constants/status.js';
import { useFetch } from '../../hooks/useFetch.js';
import '../../styles/staff-jobs.css';

const EMPTY_JOBS = Object.freeze([]);

const FILTER_OPTIONS = [
  { value: '', label: 'Tất cả' },
  { value: 'todo', label: JOB_STATUS.todo },
  { value: 'in_progress', label: JOB_STATUS.in_progress },
  { value: 'done', label: JOB_STATUS.done },
];

function groupJobsByDate(jobs) {
  const groups = [];
  const byKey = new Map();

  for (const job of jobs) {
    const key = job.date || '__unscheduled__';
    let group = byKey.get(key);
    if (!group) {
      group = {
        key,
        heading: job.date ? formatDate(job.date) : 'Chỉnh ảnh (chưa gắn ngày)',
        items: [],
      };
      byKey.set(key, group);
      groups.push(group);
    }
    group.items.push(job);
  }

  return groups;
}

export function StaffJobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const statusParam = searchParams.get('status') || '';

  const endpoint = statusParam ? `/api/jobs?status=${encodeURIComponent(statusParam)}` : '/api/jobs';

  const { data, error, loading, reload } = useFetch(endpoint);
  const jobs = data?.jobs || EMPTY_JOBS;
  const { query, setQuery } = useListFilters();
  const groups = useMemo(() => {
    const key = searchable(query);
    return groupJobsByDate(
      key
        ? jobs.filter((job) =>
            searchable(
              [job.bookingCode, job.customer?.name, job.room?.name, job.packageName, JOB_KIND[job.kind]].join(' '),
            ).includes(key),
          )
        : jobs,
    );
  }, [jobs, query]);

  const handleFilterChange = (nextStatus) => {
    if (!nextStatus) {
      setSearchParams({});
    } else {
      setSearchParams({ status: nextStatus });
    }
  };

  const emptyMessage =
    statusParam && JOB_STATUS[statusParam]
      ? `Không có việc nào ở trạng thái "${JOB_STATUS[statusParam]}".`
      : 'Bạn chưa có việc nào được giao.';

  return (
    <Layout mainClassName="section-shell page-main role-desk staff-desk">
      <section className="staff-page" aria-labelledby="staff-jobs-heading">
        <header className="staff-page-header">
          <div className="role-title">
            <div>
              <p className="section-eyebrow">Lịch làm việc</p>
              <h1 id="staff-jobs-heading">Việc của tôi</h1>
            </div>
            <DeskSearch label="Tìm ca, khách, phòng, mã" value={query} onChange={setQuery} />
          </div>

          <div className="staff-filter-bar" role="group" aria-label="Lọc công việc theo trạng thái">
            {FILTER_OPTIONS.map((option) => (
              <button
                key={option.value || 'all'}
                type="button"
                className="staff-filter-btn"
                aria-pressed={statusParam === option.value}
                onClick={() => handleFilterChange(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </header>

        <AsyncState
          loading={loading}
          error={error}
          onRetry={reload}
          isEmpty={groups.length === 0}
          emptyMessage={
            query.trim() ? 'Không tìm thấy việc phù hợp. Thử từ khóa khác hoặc đổi trạng thái.' : emptyMessage
          }
        >
          <div className="staff-groups">
            {groups.map((group) => (
              <section key={group.key} className="staff-date-group" aria-label={group.heading}>
                <h2 className="staff-date-heading">
                  <StudioIcon name="calendar" />
                  {group.heading}
                  <span>{group.items.length} việc</span>
                </h2>
                <div className="staff-job-list">
                  {group.items.map((job) => {
                    const kindLabel = getStatusLabel(JOB_KIND, job.kind);
                    const timeText =
                      job.start && job.end ? `${job.start}–${job.end}` : 'Chỉnh ảnh sau khi khách chọn ảnh';
                    const roomText = job.room
                      ? job.room.name
                      : job.kind === 'edit'
                        ? 'Không dùng phòng'
                        : 'Chưa xếp phòng';

                    return (
                      <article key={job.id} className="staff-job-card" data-kind={job.kind}>
                        <div className="staff-job-card-top">
                          <h3>
                            <span className="job-mark">
                              <StudioIcon
                                name={job.kind === 'shoot' ? 'lens' : job.kind === 'makeup' ? 'brush' : 'image'}
                              />
                            </span>{' '}
                            {kindLabel} · {job.bookingCode}
                          </h3>
                          <StatusBadge map={JOB_STATUS} status={job.status} />
                        </div>

                        <dl className="staff-job-meta">
                          <div className="staff-job-meta-row">
                            <dt>Giờ:</dt>
                            <dd>{timeText}</dd>
                          </div>
                          <div className="staff-job-meta-row">
                            <dt>Phòng:</dt>
                            <dd>{roomText}</dd>
                          </div>
                          <div className="staff-job-meta-row">
                            <dt>Khách hàng:</dt>
                            <dd>{job.customer?.name}</dd>
                          </div>
                          <div className="staff-job-meta-row">
                            <dt>Gói:</dt>
                            <dd>{job.packageName}</dd>
                          </div>
                          <div className="staff-job-meta-row">
                            <dt>Ảnh xem trước:</dt>
                            <dd>{job.previewCount} ảnh</dd>
                          </div>
                          {job.note && (
                            <div className="staff-job-meta-row">
                              <dt>Ghi chú:</dt>
                              <dd>{job.note}</dd>
                            </div>
                          )}
                        </dl>

                        <div className="staff-job-card-actions">
                          <Link
                            className="staff-job-link"
                            aria-label={'Xem việc ' + kindLabel + ' ' + job.bookingCode}
                            state={{ status: statusParam }}
                            to={`/staff/jobs/${encodeURIComponent(job.id)}`}
                          >
                            Xem việc <StudioIcon name="next" />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </AsyncState>
      </section>
    </Layout>
  );
}
