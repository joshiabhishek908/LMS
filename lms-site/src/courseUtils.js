export function formatCoursePrice(course) {
  if (course.price == null) return 'To be confirmed'

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: course.currency || 'INR',
    maximumFractionDigits: 0,
  }).format(course.price)
}

export function courseValue(value) {
  return value || 'To be confirmed'
}
