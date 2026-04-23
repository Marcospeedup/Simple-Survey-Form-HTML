document.addEventListener('DOMContentLoaded', function() {
  // Full complete validation code here
  const form = document.getElementById('survey-form');
  if (!form) return;

  // CSS for errors
  const style = document.createElement('style');
  style.textContent = `
    .error { border: 2px solid red !important; }
    .valid { border: 2px solid green !important; }
    .error-msg { color: red; font-size: 0.9em; margin-top: 5px; display: block; }
    .success-msg { color: green; font-size: 0.9em; margin-top: 5px; display: block; }
  `;
  document.head.appendChild(style);

  // Field selectors
  const fields = {
    name: document.getElementById('name'),
    email: document.getElementById('email'),
    age: document.getElementById('number'),
    referral: document.getElementById('dropdown'),
    recommend: document.querySelectorAll('input[name="recommend"]'),
    features: document.querySelectorAll('input[type="checkbox"]'),
    comments: document.getElementById('comments')
  };

  // Error elements cache
  const errors = {};

  function createErrorEl(field) {
    if (!errors[field.id]) {
      const err = document.createElement('div');
      err.className = 'error-msg';
      err.id = field.id + '-error';
      field.parentNode.appendChild(err);
      errors[field.id] = err;
    }
    return errors[field.id];
  }

  function showError(field, msg) {
    field.classList.add('error');
    field.classList.remove('valid');
    const errEl = createErrorEl(field);
    errEl.textContent = msg;
    errEl.style.display = 'block';
  }

  function showValid(field) {
    field.classList.add('valid');
    field.classList.remove('error');
    const errEl = errors[field.id];
    if (errEl) errEl.style.display = 'none';
  }

  function clearErrors() {
    Object.values(fields).forEach(field => {
      if (field.classList) showValid(field);
    });
    Object.values(errors).forEach(el => el.style.display = 'none');
  }

  // Validation functions
  function validateName() {
    const val = fields.name.value.trim();
    if (val.length === 0) return {valid: false, msg: 'Name is required'};
    if (val.length < 2) return {valid: false, msg: 'Name must be at least 2 characters'};
    return {valid: true};
  }

  function validateEmail() {
    const val = fields.email.value.trim();
    if (val.length === 0) return {valid: false, msg: 'Email is required'};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(val)) return {valid: false, msg: 'Please enter a valid email'};
    return {valid: true};
  }

  function validateAge() {
    const val = fields.age.value;
    if (val.length === 0) return {valid: false, msg: 'Age is required'};
    const num = parseInt(val, 10);
    if (isNaN(num)) return {valid: false, msg: 'Age must be a number'};
    if (num < 10 || num > 100) return {valid: false, msg: 'Age must be between 10 and 100'};
    return {valid: true};
  }

  function validateReferral() {
    if (fields.referral.value === '') return {valid: false, msg: 'Please select an option'};
    return {valid: true};
  }

  function validateRecommend() {
    const checked = Array.from(fields.recommend).some(r => r.checked);
    if (!checked) return {valid: false, msg: 'Please select Yes or No'};
    return {valid: true};
  }

  function validateFeatures() {
    const checked = Array.from(fields.features).some(f => f.checked);
    if (!checked) return {valid: false, msg: 'Please select at least one feature'};
    return {valid: true};
  }

  function validateComments() {
    const val = fields.comments.value.trim();
    if (val.length > 0 && val.length < 10) return {valid: false, msg: 'Comments must be at least 10 characters or leave empty'};
    return {valid: true};
  }

  // Real-time validation
  function addRealTimeValidation(field, validator) {
    field.addEventListener('input', function() {
      const result = validator();
      if (result.valid) {
        showValid(field);
      } else {
        showError(field, result.msg);
      }
    });
    if (field.tagName === 'SELECT') {
      field.addEventListener('change', function() {
        const result = validator();
        if (result.valid) {
          showValid(field);
        } else {
          showError(field, result.msg);
        }
      });
    }
  }

  // Add real-time to text/number/email/select
  addRealTimeValidation(fields.name, validateName);
  addRealTimeValidation(fields.email, validateEmail);
  addRealTimeValidation(fields.age, validateAge);
  addRealTimeValidation(fields.referral, validateReferral);

  // For radio
  fields.recommend.forEach(radio => {
    radio.addEventListener('change', () => {
      const result = validateRecommend();
      if (result.valid) {
        showValid(radio); // apply to first
      } else {
        showError(radio, result.msg);
      }
    });
  });

  // For checkboxes
  fields.features.forEach(cb => {
    cb.addEventListener('change', () => {
      const result = validateFeatures();
      if (result.valid) {
        showValid(cb);
      } else {
        showError(cb, result.msg);
      }
    });
  });

  addRealTimeValidation(fields.comments, validateComments);

  // Form validation on submit
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    clearErrors();

    let isValid = true;

    const validations = [
      validateName(),
      validateEmail(),
      validateAge(),
      validateReferral(),
      validateRecommend(),
      validateFeatures(),
      validateComments()
    ];

    validations.forEach((result, index) => {
      if (!result.valid) {
        isValid = false;
        // Show error for corresponding field
        const fieldKeys = ['name', 'email', 'age', 'referral', 'recommend', 'features', 'comments'];
        const key = fieldKeys[index];
        showError(fields[key] || fields.recommend[0] || fields.features[0], result.msg);
      }
    });

    if (isValid) {
      // Process form data
      const formData = {
        name: fields.name.value.trim(),
        email: fields.email.value.trim(),
        age: parseInt(fields.age.value),
        referral: fields.referral.value,
        recommend: Array.from(fields.recommend).find(r => r.checked)?.value || '',
        features: Array.from(fields.features).filter(f => f.checked).map(f => f.value),
        comments: fields.comments.value.trim()
      };

      console.log('Form data processed:', formData);
      alert('Form submitted successfully! Check console for data.');
      form.reset();
    } else {
      // Scroll to first error
      const firstError = document.querySelector('.error');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      alert('Please fix the errors above.');
    }
  });
});

