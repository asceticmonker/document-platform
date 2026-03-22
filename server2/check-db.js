const bcrypt = require('bcryptjs');
const hashedPassword = '$2a$10$dGrlXPiccfYfHlGlgIHdCuHNJJ81VXMJ1icKpb.PvG7Eggg6CHMJW';
const isMatch = bcrypt.compareSync('admin123', hashedPassword);
console.log(isMatch ? '密码正确' : '密码错误');