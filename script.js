let jobs = JSON.parse(localStorage.getItem('jobs')) || [];

function saveJobs() {
  localStorage.setItem('jobs', JSON.stringify(jobs));
  updateDisplay();
}

function updateDisplay() {
  const searchTerm = document.getElementById('search').value.toLowerCase();
  const filterStatus = document.getElementById('filterStatus').value;
  const jobList = document.getElementById('jobs');
  jobList.innerHTML = '';
  jobs.filter(job => 
    (job.company.toLowerCase().includes(searchTerm) || job.title.toLowerCase().includes(searchTerm)) &&
    (filterStatus === '' || job.status === filterStatus)
  ).forEach(job => {
    const li = document.createElement('li');
    li.className = 'border p-2 rounded flex justify-between items-center cursor-pointer hover:bg-gray-100';
    li.innerHTML = `
      <span onclick="showJobDetails(${job.id})">${job.company} - ${job.title} (${job.status})</span>
      <button onclick="deleteJob(${job.id}); event.stopPropagation()" class="text-red-500 hover:text-red-700 ml-2">Delete</button>
    `;
    jobList.appendChild(li);
  });
}

document.getElementById('jobForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const company = document.getElementById('company').value;
  const title = document.getElementById('title').value;
  const date = document.getElementById('date').value;
  if (company && title && date) {
    jobs.push({ id: Date.now(), company, title, date, status: 'Applied', notes: '' });
    saveJobs();
    this.reset();
  }
});

function deleteJob(id) {
  jobs = jobs.filter(job => job.id !== id);
  saveJobs();
}

function showJobDetails(id) {
  const job = jobs.find(j => j.id === id);
  document.getElementById('jobTitle').textContent = `${job.company} - ${job.title}`;
  document.getElementById('jobDate').textContent = `Applied: ${job.date}`;
  document.getElementById('jobStatus').value = job.status;
  document.getElementById('jobNotes').value = job.notes || '';
  document.getElementById('jobDetails').classList.remove('hidden');
}

function saveJobDetails() {
  const id = jobs.find(j => j.company + ' - ' + j.title === document.getElementById('jobTitle').textContent).id;
  const job = jobs.find(j => j.id === id);
  job.status = document.getElementById('jobStatus').value;
  job.notes = document.getElementById('jobNotes').value;
  saveJobs();
  closeDetails();
}

function closeDetails() {
  document.getElementById('jobDetails').classList.add('hidden');
}

function exportJobs() {
  const json = JSON.stringify(jobs);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'jobs.json';
  a.click();
}

document.getElementById('importFile').addEventListener('change', function(e) {
  const file = e.target.files[0];
  const reader = new FileReader();
  reader.onload = function(event) {
    jobs = JSON.parse(event.target.result);
    saveJobs();
  };
  reader.readAsText(file);
});

['search', 'filterStatus'].forEach(id => {
  document.getElementById(id).addEventListener('input', updateDisplay);
});

updateDisplay();