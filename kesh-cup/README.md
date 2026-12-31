# Kesh Cup 5 • WebSocket

## Kompyuterda ishga tushirish

Python 3.11+ bilan arxivni ochgan papkada buyruqlarni bajaring.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python server.py
```

Kompyuterda http://localhost:8080 manzilini oching. Bir Wi-Fi tarmog‘idagi do‘stingiz kompyuteringizning mahalliy IP manzili va 8080 portidan foydalanadi. Masalan, http://192.168.1.20:8080 manzilidagi IP o‘rniga kompyuteringiz manzilini yozing. Server ishlashi uchun terminalni ochiq qoldiring.

## Internet orqali

Papka tarkibini Python va uzoq WebSocket ulanishlarini qo‘llaydigan hostingga joylang. O‘rnatish buyrug‘i `pip install -r requirements.txt`, ishga tushirish buyrug‘i `python server.py`. Dockerfile ham mavjud. PORT muhit o‘zgaruvchisi qo‘llanadi. HTTPS, asl Host sarlavhasi va /room uchun WebSocket Upgrade kerak. Bir nusxa ishlating, xonalar tezkor xotirada. Statik hosting server.py faylini ishga tushirmaydi.

## O‘ynash

Ikkala o‘yinchi bir xil server manzilini ochadi. Ko‘k jamoa egasi format va vaqtni tanlab «Xona yarat»ni bosadi. Qizil jamoa egasi jamoasini nomlab, 7 belgili kodni kiritadi va «Kirish»ni bosadi. Mezbon «Boshlash»ni bosadi. Ikkala qurilmada WASD va Space, yoki sensorli tugmalar ishlaydi. Pauzadan mezbon davom ettiradi.

Kod xonaga kirish huquqini beradi. Uni faqat do‘stingiz bilan ulashing. Hisobni mezbon qurilmasi yuritadi. Sahifa yopilsa yoki aloqa uzilsa, yangi xona kerak bo‘ladi. Bo‘sh xonaning kutish vaqti 10 daqiqa. Natijalar bazaga yozilmaydi.
