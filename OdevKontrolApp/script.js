// 1. Sabitler
const tableBody = document.querySelector('#homeworkTable tbody');
const HOMEWORK_STORAGE_KEY = 'homeworkData';
const STUDENT_STORAGE_KEY = 'studentKeys';

const statuses = ['Yapmadı', 'Yaptı', 'Eksik', 'Gelmedi', 'Kitabı getirmedi']; 
const generalCols = ['konu', 'sayfa', 'verilisTarihi', 'kontrolTarihi'];

// 2. Veri Yükleme Fonksiyonları
let homeworkData = [];
let studentKeys = [];

// Local Storage'dan verileri çekip değişkenlere atar.
function loadDataFromStorage() {
    // Ödev Verilerini Yükle
    const storedHomework = localStorage.getItem(HOMEWORK_STORAGE_KEY);
    if (storedHomework) {
        // JSON formatındaki metni JavaScript objesine çevir
        homeworkData = JSON.parse(storedHomework);
    } else {
        // Eğer Local Storage'da veri yoksa, başlangıç verilerini kullan
        homeworkData = [
            {
                konu: "1 Sayı Kümeleri",
                sayfa: "1-9",
                verilisTarihi: "8 Eylül C.tesi",
                kontrolTarihi: "15 Eylül C.tesi",
                ali: "Yaptı",
                tunahan: "Yapmadı",
                yusuf: "Eksik",
                ege: "Gelmedi",
                mehmet: "Kitabı getirmedi"
            },
            {
                konu: "2 Tamsayı Çeşitleri",
                sayfa: "Eki. 15",
                verilisTarihi: "15 Eylül C.tesi",
                kontrolTarihi: "23 Eylül C.tesi",
                ali: "Yaptı",
                tunahan: "Eksik",
                yusuf: "Gelmedi",
                ege: "Yaptı",
                mehmet: "Yapmadı"
            }
        ];
    }
    
    // Öğrenci Anahtarlarını Yükle
    const storedStudents = localStorage.getItem(STUDENT_STORAGE_KEY);
    if (storedStudents) {
        studentKeys = JSON.parse(storedStudents);
    } else {
        // Eğer Local Storage'da veri yoksa, başlangıç öğrencilerini kullan
        studentKeys = ['ali', 'tunahan', 'yusuf', 'ege', 'mehmet'];
    }
}

// 3. Veri Kaydetme Fonksiyonu
// Tüm veri değişimlerinin sonunda bu fonksiyon çağrılacak.
function saveDataToStorage() {
    // JavaScript objesini JSON formatında metne çevirip kaydet
    localStorage.setItem(HOMEWORK_STORAGE_KEY, JSON.stringify(homeworkData));
    localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(studentKeys));
}

// 4. Durum Metinlerini CSS Sınıflarına Dönüştürme (Değişmedi)
function getStatusClass(statusText) {
    if (!statusText) return '';
    const normalized = statusText
        .toLowerCase()
        .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ü/g, 'u')
        .replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ç/g, 'c')
        .replace(/\s+/g, ''); 
    
    if (normalized.includes('yapti')) return 'yapti';
    if (normalized.includes('yapmadi') || normalized.includes('yapilmadi')) return 'yapmadi';
    if (normalized.includes('eksik')) return 'eksik';
    if (normalized.includes('gelmedi')) return 'gelmedi';
    if (normalized.includes('kitabigetirmedi')) return 'kitapgetirmedi';

    return '';
}

// 5. Durum Güncelleme Fonksiyonu (Tıklanabilir hücre)
function handleStatusClick(event) {
    const cell = event.currentTarget;
    const rowIndex = parseInt(cell.dataset.rowIndex);
    const student = cell.dataset.student;

    if (isNaN(rowIndex) || !student) return;

    const currentStatus = homeworkData[rowIndex][student] || 'Yapmadı';
    let currentIndex = statuses.indexOf(currentStatus);
    
    let nextIndex = (currentIndex + 1) % statuses.length;
    const nextStatus = statuses[nextIndex];

    homeworkData[rowIndex][student] = nextStatus;
    
    // Değişikliği Local Storage'a kaydet
    saveDataToStorage(); 
    
    renderTable();
}

// 6. Öğrenci Ekleme Fonksiyonu
function addStudent() {
    const nameInput = document.getElementById('newStudentName');
    const studentName = nameInput.value.trim();

    if (!studentName) {
        alert("Lütfen öğrencinin adını girin.");
        return;
    }

    const studentKey = studentName.toLowerCase().replace(/\s/g, '').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ç/g, 'c'); 

    if (studentKeys.includes(studentKey)) {
        alert(`${studentName} isimli öğrenci zaten listede.`);
        nameInput.value = '';
        return;
    }

    studentKeys.push(studentKey);

    homeworkData.forEach(homework => {
        homework[studentKey] = 'Yapmadı'; 
    });
    
    // Değişikliği Local Storage'a kaydet
    saveDataToStorage(); 

    renderTable();
    nameInput.value = '';
}
// **YENİ FONKSİYON: Öğrenci Silme**
function deleteStudent() {
    const selectBox = document.getElementById('studentSelectToDelete');
    const studentKeyToDelete = selectBox.value;

    if (!studentKeyToDelete) {
        alert("Lütfen silmek istediğiniz bir öğrenci seçin.");
        return;
    }

    if (!confirm(`Gerçekten ${studentKeyToDelete.toUpperCase()} adlı öğrenciyi silmek istiyor musunuz? Bu işlem geri alınamaz.`)) {
        return;
    }

    // 1. studentKeys listesinden öğrenciyi sil
    studentKeys = studentKeys.filter(key => key !== studentKeyToDelete);

    // 2. homeworkData listesindeki her ödevden o öğrenciye ait sütunu sil
    homeworkData.forEach(homework => {
        delete homework[studentKeyToDelete];
    });

    // 3. Verileri Local Storage'a kaydet
    saveDataToStorage();

    // 4. Tabloyu ve Seçim Kutusunu yeniden çiz
    renderTable();
}

// **YENİ FONKSİYON: Silme Seçim Kutusunu Doldurma**
function fillStudentSelectBox() {
    const selectBox = document.getElementById('studentSelectToDelete');
    selectBox.innerHTML = '<option value="">Silinecek Öğrenciyi Seç</option>'; // Varsayılan seçeneği koru

    studentKeys.forEach(key => {
        const option = document.createElement('option');
        option.value = key;
        // Key'i başlık formatına çevirerek göster (örn: ali -> Ali)
        option.textContent = key.charAt(0).toUpperCase() + key.slice(1);
        selectBox.appendChild(option);
    });
}

// 7. Ödev Ekleme Fonksiyonu
function addHomework() {
    const konuInput = document.getElementById('newKonu');
    const sayfaInput = document.getElementById('newSayfa');
    
    const konu = konuInput.value.trim();
    const sayfa = sayfaInput.value.trim();

    if (!konu || !sayfa) {
        alert("Lütfen Konu ve Sayfa bilgilerini doldurun.");
        return;
    }

    const newHomework = {
        konu: konu,
        sayfa: sayfa,
        verilisTarihi: new Date().toLocaleDateString('tr-TR'),
        kontrolTarihi: 'Kontrol Bekleniyor',
    };
    
    studentKeys.forEach(key => {
        newHomework[key] = 'Yapmadı';
    });

    homeworkData.push(newHomework);
    
    // Değişikliği Local Storage'a kaydet
    saveDataToStorage(); 

    renderTable();

    konuInput.value = '';
    sayfaInput.value = '';
}
// YENİ FONKSİYON: Hücreye tıklandığında düzenleme modunu açar
function enableEdit(event) {
    const cell = event.currentTarget;
    const rowIndex = parseInt(cell.dataset.rowIndex);
    const key = cell.dataset.key; // 'konu', 'sayfa', 'verilisTarihi', 'kontrolTarihi'

    // Durum hücreleri düzenlenemez
    if (cell.classList.contains('status-cell')) return;

    const originalValue = homeworkData[rowIndex][key];

    // Input oluşturma
    const input = document.createElement('input');
    input.type = 'text';
    input.value = originalValue;
    input.style.width = '100%';
    input.style.boxSizing = 'border-box';

    cell.innerHTML = '';
    cell.appendChild(input);
    input.focus();

    // Kaydetme işlemi
    const saveEdit = () => {
        const newValue = input.value.trim();
        if (newValue !== originalValue) {
            homeworkData[rowIndex][key] = newValue;
            saveDataToStorage();
            renderTable(); // Tabloyu yeniden çiz
        } else {
            // Değişiklik yoksa sadece tabloyu yenile
            cell.textContent = originalValue;
        }
    };

    // Enter tuşuna basıldığında kaydet
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveEdit();
        }
    });
    
    // Odak kaybedildiğinde kaydet (başka yere tıklandığında)
    input.addEventListener('blur', saveEdit);
}

// 8. Tabloyu Doldurma Fonksiyonu (Ana Çizim)
function renderTable() {
    const tableHead = document.querySelector('#homeworkTable thead');
    const tableBody = document.querySelector('#homeworkTable tbody');
    
    // HEADER (BAŞLIK) DİNAMİK OLUŞTURMA
    tableHead.innerHTML = '';
    let headerRow = tableHead.insertRow();
    
    generalCols.forEach(key => {
        let th = document.createElement('th');
        th.textContent = key.charAt(0).toUpperCase() + key.slice(1); 
        headerRow.appendChild(th);
    });
    
    studentKeys.forEach(key => {
        let th = document.createElement('th');
        th.textContent = key.charAt(0).toUpperCase() + key.slice(1); 
        headerRow.appendChild(th);
    });
    
    // BODY (GÖVDE) OLUŞTURMA
    tableBody.innerHTML = ''; 
    
    homeworkData.forEach((rowData, rowIndex) => {
        const row = tableBody.insertRow(); 

        generalCols.forEach(key => {
            const cell = row.insertCell();
            cell.textContent = rowData[key];
			
			cell.dataset.rowIndex = rowIndex;
            cell.dataset.key = key;
            cell.ondblclick = enableEdit; // Tıklama olayını bağla
        });

        studentKeys.forEach(key => {
            const cell = row.insertCell();
            const status = rowData[key] || 'Yapmadı'; 
            
            // BURADA DEĞİŞİKLİK YAPILDI: EMOJİLİ METİN KULLANILDI
            cell.textContent = statusWithEmoji(status); 
            cell.classList.add(getStatusClass(status));

            cell.classList.add('status-cell'); 
            cell.dataset.rowIndex = rowIndex; 
            cell.dataset.student = key; 
            cell.onclick = handleStatusClick; 
        });
    });
	fillStudentSelectBox();
	fillHomeworkSelectBox();
}
// **YENİ FONKSİYON: Ödev Silme**
function deleteHomework() {
    const selectBox = document.getElementById('homeworkSelectToDelete');
    const homeworkIndexStr = selectBox.value;

    if (homeworkIndexStr === "") {
        alert("Lütfen silmek istediğiniz bir ödev seçin.");
        return;
    }
    
    // Değeri integer'a çevir
    const homeworkIndexToDelete = parseInt(homeworkIndexStr);
    
    if (isNaN(homeworkIndexToDelete) || homeworkIndexToDelete < 0 || homeworkIndexToDelete >= homeworkData.length) {
        alert("Geçersiz ödev seçimi.");
        return;
    }

    const homework = homeworkData[homeworkIndexToDelete];
    const confirmText = `${homework.konu} (${homework.sayfa}) ödevini silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`;

    if (!confirm(confirmText)) {
        return;
    }

    // homeworkData listesinden ödevi sil
    homeworkData.splice(homeworkIndexToDelete, 1);

    // Verileri Local Storage'a kaydet
    saveDataToStorage();

    // Tabloyu ve Seçim Kutusunu yeniden çiz
    renderTable();
}
// **YENİ FONKSİYON: Ödev Silme Seçim Kutusunu Doldurma**
function fillHomeworkSelectBox() {
    const selectBox = document.getElementById('homeworkSelectToDelete');
    selectBox.innerHTML = '<option value="">Silinecek Ödevi Seç</option>';

    homeworkData.forEach((homework, index) => {
        const option = document.createElement('option');
        // index'i value olarak kullanıyoruz ki hangi ödev olduğunu bilelim
        option.value = index; 
        option.textContent = `${homework.konu} - ${homework.sayfa}`;
        selectBox.appendChild(option);
    });
}

// YENİ FONKSİYON: Durum metnine emoji ekler
function statusWithEmoji(statusText) {
    if (!statusText) return '';
    
    switch (statusText) {
        case 'Yaptı':
            return '✅ Yaptı'; 
        case 'Eksik':
            return '⚠️ Eksik'; 
        case 'Yapmadı':
            return '❌ Yapmadı'; 
        case 'Gelmedi':
            return '🚶 Gelmedi'; 
        case 'Kitabı getirmedi':
            return '📖 Kitap Yok'; // Kitap ve çarpı emojisi yerine daha kibar bir ifade
        default:
            return statusText;
    }
}



// **YENİ FONKSİYON: Öğrenci Yönetimi Alanını Açıp Kapatma**
function toggleStudentManagement() {
    const managementArea = document.getElementById('studentManagementArea');
    const toggleButton = document.getElementById('toggleButton');

    if (managementArea.style.display === 'none' || managementArea.style.display === '') {
        managementArea.style.display = 'block';
        toggleButton.textContent = 'Öğrenci Yönetimini Kapat';
        toggleButton.style.backgroundColor = '#ffc107'; // Kapatmak için sarı renk
    } else {
        managementArea.style.display = 'none';
        toggleButton.textContent = 'Öğrenci Yönetimini Aç';
        toggleButton.style.backgroundColor = '#007bff'; // Açmak için mavi renk
    }
}

// Uygulama yüklendiğinde: 
// 1. Local Storage'dan verileri yükle.
// 2. Tabloyu çiz.
document.addEventListener('DOMContentLoaded', () => {
    loadDataFromStorage();
    renderTable();
});
document.addEventListener('DOMContentLoaded', () => {
    loadDataFromStorage();
    renderTable();
});