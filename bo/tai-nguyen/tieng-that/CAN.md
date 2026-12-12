# Kho tiếng thật của kênh — danh sách cần có

Mỗi loại một thư mục `tai-nguyen/tieng-that/<loai>/`, bỏ 2–4 tệp (mp3/wav) **khác nhau** cùng loại.
Có tệp thì `tieng_dong.py` tự dùng tiếng thật thay tiếng tự tạo. Tiếng lẻ lặp nhiều lần (gõ 3 tiếng) sẽ lấy mỗi lần một tệp, để không nghe y hệt nhau.
Mỗi tệp phải được anh nghe duyệt trước khi đẩy git. Ghi nguồn và giấy phép vào `NGUON.txt` cùng thư mục.
Không dùng tiếng có cao độ tổng hợp (luật 2026-12-12).

**Đã có (2026-12-12, ElevenLabs Sound Effects v3, anh duyệt):** go (2 tệp), cheo (2), song, quan, tim, giot, rung, toe, vung, keo, chuong, ho, gio, dap, buoc.
**Còn thiếu:** cho, lang, dem, tre (nền 30 s loop, ~50 credit mỗi nền), but. Thiếu thì máy vẫn dùng tiếng tự tạo.
Cách tạo: ElevenLabs (connector) node `sfx`, model `eleven_text_to_sound_v3`, `prompt_influence` 0.5; nền: `duration_seconds` 30 + `loop` true. GenMax KHÔNG có tạo tiếng động (đã kiểm 2026-12-12).

Thứ tự ưu tiên: dùng nhiều + nghe giả nhất trước. Số lần là số lần dùng trong Chèo đò đêm.

| # | loai | Tiếng cần | Dùng | Từ khoá tìm kho CC0 | Gợi ý mô tả nếu tạo bằng ElevenLabs |
|---|---|---|---|---|---|
| 1 | `song` | Sông đêm, nước vỗ mạn đò khẽ, không người | 136 | river night gentle water lapping boat | gentle river water lapping against a wooden boat hull at night, calm, no voices |
| 2 | `quan` | Phòng/quán đêm lặng, có tiếng gió xa | 106 | room tone night quiet rural house | quiet empty wooden house interior at night, faint distant wind, no insects |
| 3 | `cheo` | Mái chèo khuấy nước + cọt kẹt cọc chèo | 46 | rowing oar wooden boat splash creak | single wooden oar stroke in calm river water with soft creak of oarlock |
| 4 | `go` | Gõ đốt tay lên ván gỗ, khô, đục | 19 | knock wood door knuckle single | single knuckle knock on old wooden plank, dry and dull |
| 5 | `cho` | Chợ quê lao xao (không nghe rõ chữ) | 16 | market crowd murmur rural distant | distant rural outdoor market murmur, indistinct voices, no music |
| 6 | `lang` | Làng ban ngày, gió nhẹ qua lá | 13 | wind leaves light daytime village | light breeze through leaves in a quiet village during the day, no birds |
| 7 | `tim` | Tim đập chậm, trầm | 11 | heartbeat slow low | slow deep heartbeat, close, muffled |
| 8 | `dem` | Đêm ngoài trời, gió đêm (không dế) | 11 | night wind outdoor field calm | calm night wind over open rice fields, no insects |
| 9 | `giot` | Giọt nước rơi trong nhà tối | 6 | water drip single cave | single water drop falling into a small puddle in a dark room |
| 10 | `tre` | Gió lùa bụi tre, lá xào, thân tre kẽo kẹt | 5 | bamboo wind rustle creak | wind through a bamboo grove, leaves rustling, bamboo stalks creaking |
| 11 | `rung` | Điện thoại rung trên mặt gỗ | 4 | phone vibrate table wood | mobile phone vibrating on a wooden table, two short buzzes |
| 12 | `vung` | Người vùng vẫy dưới nước | 3 | struggle water splash thrash | person thrashing and struggling in river water, heavy splashes |
| 13 | `toe` | Vật/người rơi tõm xuống sông | 2 | body fall water splash | heavy body falling into a river, deep splash |
| 14 | `buoc` | Bước chân sân đất / ván | 2 | footsteps dirt barefoot slow | slow footsteps on packed dirt courtyard |
| 15 | `keo` | Cửa gỗ kẽo kẹt | 2 | door creak old wooden | old wooden door slowly creaking open |
| 16 | `dap` | Cửa gỗ đập mạnh | 0 | door slam wooden | heavy wooden door slamming shut |
| 17 | `chuong` | Chuông chùa boong một tiếng | 1 | temple bell single strike | single deep strike of a large bronze temple bell, long decay |
| 18 | `ho` | Người già ho khan | 1 | old man cough | elderly man dry cough, twice |
| 19 | `but` | Ngòi bút sột soạt trên giấy | 1 | pen writing paper scratch | dip pen scratching on rough paper |
| 20 | `gio` | Gió rít khe | 1 | wind whistle gap | wind howling through a gap in a wooden wall |

`hu` (cú hù) giữ tiếng riêng của kênh `tai-nguyen/hu.mp3`, không đưa vào kho.
