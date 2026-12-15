import {useEffect, useState} from 'react';

const CURRENT_USER = 'Nam';
const empty = {roomId: '1', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({initialRoomId}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({...empty, roomId: initialRoomId ? String(initialRoomId) : empty.roomId});
  const [bookForColleague, setBookForColleague] = useState(false);
  const [colleagueName, setColleagueName] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetch('/api/rooms').then((response) => response.json()).then(setRooms);
  }, []);

  const field = (name) => ({value: form[name], onChange: (event) => setForm({...form, [name]: event.target.value})});

  const submit = async (event) => {
    event.preventDefault();
    const trimmedColleague = colleagueName.trim();
    if (bookForColleague && !trimmedColleague) {
      setIsError(true);
      setMessage('Vui lòng nhập tên đồng nghiệp');
      return;
    }

    const isProxy = bookForColleague && trimmedColleague !== CURRENT_USER;
    const payload = {
      ...form,
      owner: isProxy ? trimmedColleague : CURRENT_USER,
      bookedBy: isProxy ? CURRENT_USER : null,
    };

    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (response.ok) {
      setIsError(false);
      setMessage(isProxy ? `Đã đặt phòng hộ ${trimmedColleague}` : 'Đã đặt phòng');
    } else {
      setIsError(true);
      setMessage(result.error || 'Không thể đặt phòng');
    }
  };

  return (
    <form onSubmit={submit}>
      <label>Phòng <select {...field('roomId')}>{rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
      <label>Nội dung <input {...field('title')} /></label>
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={bookForColleague}
          onChange={(event) => {
            setBookForColleague(event.target.checked);
            if (!event.target.checked) setColleagueName('');
          }}
        />
        Đặt hộ đồng nghiệp
      </label>
      {bookForColleague && (
        <label>
          Tên đồng nghiệp
          <input
            type="text"
            placeholder="Nhập tên đồng nghiệp (ví dụ: Hà, Minh...)"
            value={colleagueName}
            onChange={(event) => setColleagueName(event.target.value)}
          />
        </label>
      )}
      <label>Ngày <input type="date" {...field('date')} /></label>
      <label>Từ <input type="time" {...field('startTime')} /></label>
      <label>Đến <input type="time" {...field('endTime')} /></label>
      <button type="submit">Đặt phòng</button>
      {message && <p className={isError ? 'form-message error' : 'form-message'}>{message}</p>}
    </form>
  );
}
