export function requiresMakeup(pkg, extraIds) {
  return pkg?.includesMakeup === true || extraIds.includes('ex-makeup');
}

export function bookingScheduleError(items, hasMakeup) {
  const shoot = items.filter(({ kind }) => kind === 'shoot')
    .reduce((first, item) => !first || item.start < first.start ? item : first, null);
  if (!shoot) return 'Lịch phải có ca chụp ảnh.';

  const makeup = items.filter(({ kind }) => kind === 'makeup');
  if (hasMakeup && !makeup.length) return 'Dịch vụ đã chọn cần có ca makeup và thợ makeup.';
  if (!hasMakeup && makeup.length) return 'Dịch vụ đã chọn chỉ cần ca chụp ảnh, không có makeup.';
  if (hasMakeup && makeup.every(({ start }) => start > shoot.start)) {
    return 'Giờ bắt đầu makeup phải trước hoặc cùng giờ bắt đầu ca chụp đầu tiên.';
  }
  return '';
}
