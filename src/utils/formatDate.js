export const formatDate = (dateInput) => {
  let date;
  
  // Handle Firestore timestamps
  if (dateInput && typeof dateInput === 'object' && dateInput.toDate) {
    date = dateInput.toDate();
  } else {
    date = new Date(dateInput);
  }
  
  // Check if date is valid
  if (isNaN(date.getTime())) {
    return 'Invalid Date';
  }
  
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatDateShort = (dateInput) => {
  let date;
  
  // Handle Firestore timestamps
  if (dateInput && typeof dateInput === 'object' && dateInput.toDate) {
    date = dateInput.toDate();
  } else {
    date = new Date(dateInput);
  }
  
  // Check if date is valid
  if (isNaN(date.getTime())) {
    return 'Invalid Date';
  }
  
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};