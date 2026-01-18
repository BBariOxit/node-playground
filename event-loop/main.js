
// Node.js là đơn luồng (Single-threaded) nhưng Non-blocking I/O

// CẤU TRÚC
// -1. Call Stack (Ngăn xếp): Chỗ để code JSchạy. Code chạy xong thì biến mất.
// -2. Node APIs (C++ APIs): Những thứ ko phải JS thuần (như setTimeout, fs.readFile, http.request).
// Khi gọi mấy hàm này, Node nó đá đít sang cho C++ xử lý ngầm, Call Stackđi làm việc khác.
// -3. Callback Queue (Hàng đợi): Khi bọn C++ xử lý xong (ví dụ: đọc xong file, hết giờ timer),
// nó ném cái hàm callback vào đây, xếp hàng chờ đến lượt được Main Thread gọi.

// Callback queue Là tập hợp của: 
// + Microtask Queue (process.nextTick, Promise)
// + Timers Heap (setTimeout, ...)
// + Poll Queue (I/O)
// + Check Queue (setImmediate)
// + Close Queue

//Các pha (Phases) của Event Loop:
//Timers -> Pending Callbacks -> Idle, Prepare -> Poll -> Check -> Close Callbacks

console.log('1. bắt đầu')

setTimeout(() => {
  console.log('2. setTimeout (Macrotask)')
}, 0)

setImmediate(() => {
  console.log('3.setImmediate (check phase)')
})

Promise.resolve().then(() => {
  console.log('4. Promise (Microtask)')
})

process.nextTick(() => {
  console.log('5. process.nextTick (VIP Microtask)')
})

console.log('6. Kết thúc')

//output:
// 1. bắt đầu
// 6. Kết thúc
// 5. process.nextTick (VIP Microtask)
// 4. Promise (Microtask)
// 2. setTimeout (Macrotask)
// 3.setImmediate (check phase)

//các bước chạy
// bước 1: chạy code đồng bộ
// + console.log('1. Bắt đầu')    Thằng này là code thường. Main Thread xử lý ngay.
// -> In ra: 1. Bắt đầu.
// + setTimeout(...)              Thằng này là Macrotask (Timers), Nó ném callback của thằng này vào Timer Queue
// + setImmediate(...)            Thằng này là Macrotask (Check), Nó ném callback vào Check Queue.
// + Promise.resolve().then(...)  Thằng này là Microtask, Nó ném callback vào Microtask Queue (Hàng đợi Promise).
// + process.nextTick(...)        Thằng này là (Microtask xịn), Nó ném callback vào Microtask Queue nhưng độ ưu tiên cao nhất, chèn lên đầu bọn Promise.
// + console.log('6. Kết thúc')   Code thường. Làm ngay và luôn.
// -> In ra: 6. Kết thúc.

//bước 2: dọn dẹp bọn vip (Microtasks)
// Lúc này code chính đã chạy xong (Call Stack trống). 
// Trước khi Event Loop quay vòng để đón bọn Macrotask,
// nó phải dọn sạch cái hàng đợi VIP (Microtask).

// + process.nextTick(...)        Thằng này trùm cuối trong đám VIP. Nó chạy trước tiên.
// -> In ra: 5. process.nextTick (VIP Microtask)
// + Promise.resolve().then(...)  Hết thằng nextTick thì đến thằng Promise
// -> In ra: 4. Promise (Microtask).

//Bước 3: sự kiện vòng lặp (Event Loop), Đến lượt dân đen (Macrotasks)
// Giờ hàng VIP cũng trống rồi. Event Loop mới bắt đầu đi tuần tra các pha (Phases)
// + Timers Phase: Event Loop ghé qua khu Timers kiểm tra. Nó thấy thằng setTimeout (đặt 0ms) đã hết giờ chờ.
// Nó lôi callback ra ném lên Call Stack cho chạy.
// -> In ra: 2. setTimeout (Macrotask).
// + Check Phase: Sau khi Timers xong, nó lượn qua Poll rồi đến Check phase.
// Nó thấy thằng setImmediate đang ngồi đợi. -> Nó lôi ra chạy.
// -> In ra: 3. setImmediate (Check phase)