import moment from "moment";

export const formatRelativeTime = (date: string | Date) => {
  const now = moment();
  const postDate = moment(date);
  const diffInHours = now.diff(postDate, 'hours');
  const diffInDays = now.diff(postDate, 'days');
  const diffInWeeks = now.diff(postDate, 'weeks');
  const diffInMonths = now.diff(postDate, 'months');

  // Less than 24 hours - show hours, minutes, seconds
  if (diffInHours < 24) {
    const diffInMinutes = now.diff(postDate, 'minutes');
    const diffInSeconds = now.diff(postDate, 'seconds');
    
    if (diffInHours > 0) {
      return `${diffInHours}h`;
    } else if (diffInMinutes > 0) {
      return `${diffInMinutes}m`;
    } else {
      return `${diffInSeconds}s`;
    }
  }
  
  // Less than 1 week but more than 24 hours - show days
  if (diffInDays < 7) {
    return `${diffInDays}d`;
  }
  
  // Less than 1 month - show weeks
  if (diffInWeeks < 4) {
    return `${diffInWeeks}w`;
  }
  
  // More than 1 month - show month and day
  return postDate.format('MMM DD');
};

export const formatFullDate = (date: string | Date) => {
  return moment(date).format('dddd, MMMM DD, YYYY [at] h:mm A');
};