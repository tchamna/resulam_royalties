/* clafrica.js — JavaScript port of the clafrica engine (v1.0.1)
 * Converts Clafrica keyboard shortcuts to Nufi Unicode characters.
 * Matches the behaviour of the Python `clafrica` package exactly.
 */
'use strict';

const CLAFRICA_DATA = {"aff":"ɑɑ","aff1":"ɑ̀ɑ̀","aff2":"ɑ́ɑ́","aff3":"ɑ̄ɑ̄","ɑɑ1":"ɑ̀ɑ̀","ɑɑ2":"ɑ́ɑ́","ɑɑ3":"ɑ̄ɑ̄","à1":"àà","à2":"ǎ","à3":"a᷅","á1":"â","á2":"áá","á3":"a᷇","ā2":"a᷄","ā3":"āā","À2":"Ǎ","Á1":"Â","ɑ1":"ɑ̀","ɑ2":"ɑ́","ɑ3":"ɑ̄","ɑ5":"ɑ̂","ɑ7":"ɑ̌","ɑ̀1":"ɑ̀ɑ̀","ɑ̀2":"ɑ̌","ɑ̀3":"ɑ᷅","ɑ́1":"ɑ̂","ɑ́2":"ɑ́ɑ́","ɑ́3":"ɑ᷇","ɑ̄2":"ɑ᷄","ɑ̄3":"ɑ̄ɑ̄","è1":"èè","è2":"ě","è3":"e᷅","é1":"ê","é2":"éé","é3":"e᷇","ē2":"e᷄","ē3":"ēē","e̠3":"ē̠","ə1":"ə̀","ə2":"ə́","ə3":"ə̄","ə5":"ə̂","ə7":"ə̌","ə̀1":"ə̀ə̀","ə̀2":"ə̌","ə̀3":"ə᷅","ə́1":"ə̂","ə́2":"ə́ə́","ə́3":"ə᷇","ə̄2":"ə᷄","ə̄3":"ə̄ə̄","ε1":"ɛ̀","ε2":"έ","ε3":"ɛ̄","ε5":"ɛ̂","ε7":"ɛ̌","έ1":"ɛ̂","έ2":"έέ","έ3":"ɛ᷇","ɛ̀1":"ɛ̀ɛ̀","ɛ̀2":"ɛ̌","ɛ̀3":"ɛ᷅","ɛ̄2":"ɛ᷄","ɛ̄3":"ɛ̄ɛ̄","ì1":"ìì","ì2":"ǐ","ì3":"i᷅","í1":"î","í2":"íí","í3":"i᷇","ī2":"i᷄","ī3":"īī","iɑ1":"ìɑ̀","iɑ2":"íɑ́","iɑ3":"īɑ̄","iɑ5":"iɑ̂","iɑ7":"iɑ̌","ɨ1":"ɨ̀","ɨ2":"ɨ́","ɨ3":"ɨ̄","ɨ5":"ɨ̂","ɨ7":"ɨ̌","Ŋ1":"Ŋ̀","Ŋ2":"Ŋ́","Ŋ3":"Ŋ̄","Ŋ5":"Ŋ̂","Ŋ7":"Ŋ̌","ò1":"òò","ò2":"ǒ","ò3":"o᷅","ó1":"ô","ó2":"óó","ó3":"o᷇","ō2":"o᷄","ō3":"ōō","òò2":"ǒǒ","óó1":"ôô","Ò2":"Ǒ","Ó1":"Ô","ɔ1":"ɔ̀","ɔ2":"ɔ́","ɔ3":"ɔ̄","ɔ5":"ɔ̂","ɔ7":"ɔ̌","ɔ̀1":"ɔ̀ɔ̀","ɔ̀2":"ɔ̌","ɔ̀3":"ɔ᷅","ɔ́1":"ɔ̂","ɔ́2":"ɔ́ɔ́","ɔ́3":"ɔ᷇","ɔ̄2":"ɔ᷄","ɔ̄3":"ɔ̄ɔ̄","Ɔ1":"Ɔ̀","Ɔ2":"Ɔ́","Ɔ3":"Ɔ̄","Ɔ5":"Ɔ̂","Ɔ7":"Ɔ̌","ù1":"ùù","ù2":"ǔ","ù3":"u᷅","ú1":"û","ú2":"úú","ú3":"u᷇","ū2":"u᷄","ū3":"ūū","ʉ1":"ʉ̀","ʉ2":"ʉ́","ʉ3":"ʉ̄","ʉ5":"ʉ̂","ʉ7":"ʉ̌","ʉ̀1":"ʉ̀ʉ̀","ʉ̀2":"ʉ̌","ʉ̀3":"ʉ᷅","ʉ́1":"ʉ̂","ʉ́2":"ʉ́ʉ́","ʉ́3":"ʉ᷇","ʉ̄2":"ʉ᷄","ʉ̄3":"ʉ̄ʉ̄","c_":"ç","c_ced":"ç","C_":"Ç","C_ced":"Ç","a13":"a᷅","a23":"a᷇","a32":"a᷄","af13":"ɑ᷅","af23":"ɑ᷇","af32":"ɑ᷄","ai13":"ɛ᷅","ai23":"ɛ᷇","ai32":"ɛ᷄","e13":"e᷅","e23":"e᷇","e32":"e᷄","eu13":"ə᷅","eu23":"ə᷇","eu32":"ə᷄","i13":"i᷅","i23":"i᷇","i32":"i᷄","o*13":"ɔ᷅","o*23":"ɔ᷇","o*32":"ɔ᷄","o13":"o᷅","o23":"o᷇","o32":"o᷄","u13":"u᷅","u23":"u᷇","u32":"u᷄","uu13":"ʉ᷅","uu23":"ʉ᷇","uu32":"ʉ᷄","a11":"àà","a22":"áá","a33":"āā","af11":"ɑ̀ɑ̀","af22":"ɑ́ɑ́","af33":"ɑ̄ɑ̄","e11":"èè","e22":"éé","e33":"ēē","eu11":"ə̀ə̀","eu22":"ə́ə́","eu33":"ə̄ə̄","ai11":"ɛ̀ɛ̀","ai22":"έέ","ai33":"ɛ̄ɛ̄","i11":"ìì","i22":"íí","i33":"īī","o11":"òò","o22":"óó","o33":"ōō","o*11":"ɔ̀ɔ̀","o*22":"ɔ́ɔ́","o*33":"ɔ̄ɔ̄","uu11":"ʉ̀ʉ̀","uu22":"ʉ́ʉ́","uu33":"ʉ̄ʉ̄","u11":"ùù","u22":"úú","u33":"ūū","u-11":"ʉ̀ʉ̀","u-22":"ʉ́ʉ́","u-33":"ʉ̄ʉ̄","uuaf1":"ʉ̀ɑ̀","uuaf2":"ʉ́ɑ́","uuaf3":"ʉ̄ɑ̄","o*21":"ɔ̂","o*12":"ɔ̌","af12":"ɑ̌","uuaf5":"ʉɑ̂","uuaf7":"ʉɑ̌","uuaf ":"ʉɑ","eu12":"ə̌","ai12":"ɛ̌","uu12":"ʉ̌","af21":"ɑ̂","eu21":"ə̂","ai21":"ɛ̂","uu21":"ʉ̂","uaf1":"ùɑ̀","iaf1":"ìɑ̀","uaf2":"úɑ́","iaf2":"íɑ́","iaf5":"iɑ̂","iaf7":"iɑ̌","uaf3":"ūɑ̄","iaf3":"īɑ̄","oo12":"ǒǒ","oo21":"ôô","..af":"ɑ̈","..ai":"ɛ̈","..eu":"ə̈","..o*":"ɔ̈","..uu":"ʉ̈","ai1":"ɛ̀","ii1":"ìì","o*2":"ɔ́","o*3":"ɔ̄","o*1":"ɔ̀","uu1":"ʉ̀","eu1":"ə̀","eu2":"ə́","ai2":"έ","uu2":"ʉ́","eu3":"ə̄","uu3":"ʉ̄","a12":"ǎ","iaf":"iɑ","e12":"ě","i12":"ǐ","u12":"ǔ","a21":"â","e21":"ê","i21":"î","u21":"û","aa1":"àà","ua1":"ùà","ia1":"ìà","aff ":"ɑɑ","ee1":"èè","ie1":"ìè","af":"ɑ","af1":"ɑ̀","aa2":"áá","ee2":"éé","ii2":"íí","ie2":"íé","oo2":"óó","ua2":"úá","ia2":"íá","af2":"ɑ́","ii3":"īī","ai3":"ɛ̄","ie3":"īē","ee3":"ēē","oo3":"ōō","ua3":"ūā","ia3":"īā","aa3":"āā","af3":"ɑ̄","o12":"ǒ","oo1":"òò","o21":"ô","o*7":"ɔ̌","o*5":"ɔ̂","af7":"ɑ̌","eu7":"ə̌","ai7":"ɛ̌","uu7":"ʉ̌","af5":"ɑ̂","eu5":"ə̂","ai5":"ɛ̂","uu5":"ʉ̂","oo7":"ǒǒ","oo5":"ôô","..a":"ä","..b":"b̈","..c":"c̈","..d":"d̈","..e":"ë","..f":"f̈","..g":"g̈","..h":"ḧ","..i":"ï","..j":"j̈","..k":"k̈","..l":"l̈","..m":"m̈","..n":"n̈","..o":"ö","..p":"p̈","..q":"q̈","..r":"r̈","..s":"s̈","..t":"ẗ","..u":"ü","..v":"v̈","..w":"ẅ","..x":"ẍ","..y":"ÿ","..z":"z̈",".af":"ɑ̇",".ai":"ε̇",".eu":"ə̇",".o*":"ɔ̇",".uu":"ʉ̇","u1":"ù","u2":"ú","o*":"ɔ","i1":"ì","u3":"ū","a1":"à","e1":"è","n*":"ŋ","i2":"í","e2":"é","a2":"á","i3":"ī","e3":"ē","a3":"ā","o1":"ò","o2":"ó","o3":"ō","a7":"ǎ","e7":"ě","i7":"ǐ","u7":"ǔ","a5":"â","e5":"ê","i5":"î","u5":"û","o7":"ǒ","o5":"ô",".?":"ʔ",".a":"ȧ",".b":"ḃ",".c":"ċ",".d":"ḋ",".e":"ė",".f":"ḟ",".g":"ġ",".h":"ḣ",".i":"i̇",".j":"j̇",".k":"k̇",".l":"l̇",".m":"ṁ",".n":"ṅ",".o":"ȯ",".p":"ṗ",".q":"q̇",".r":"ṙ",".s":"ṡ",".t":"ṫ",".u":"u̇",".v":"v̇",".w":"ẇ",".x":"ẋ",".y":"ẏ",".z":"ż","?.":"ʔ","u-1":"ʉ̀","u-2":"ʉ́","u-3":"ʉ̄","af ":"ɑ","eu":"ə","ai":"ε","uu ":"ʉ","u-5":"ʉ̂","u-7":"ʉ̌","u- ":"ʉ","u-":"ʉ","n1":"ǹ","n2":"ń","n3":"n̄","n7":"ň","n5":"n̂","m1":"m̀","m2":"ḿ","m3":"m̄","m7":"m̌","m5":"m̂","N1":"Ǹ","N2":"Ń","N3":"N̄","N7":"Ň","N5":"N̂","N*1":"Ŋ̀","N*2":"Ŋ́","N*3":"Ŋ̄","N*7":"Ŋ̌","N*5":"Ŋ̂","N*":"Ŋ","M1":"M̀","M2":"Ḿ","M3":"M̄","M7":"M̌","M5":"M̂","A1":"À","A2":"Á","A3":"Ā","A7":"Ǎ","A5":"Â","E1":"È","E2":"É","E3":"Ē","E7":"Ě","E5":"Ê","O1":"Ò","O2":"Ó","O3":"Ō","O7":"Ǒ","O5":"Ô","O*1":"Ɔ̀","O*2":"Ɔ́","O*3":"Ɔ̄","O*7":"Ɔ̌","O*5":"Ɔ̂","O*":"Ɔ","A12":"Ǎ","A21":"Â","O12":"Ǒ","O21":"Ô","e3_":"ē̠","e_3":"ē̠","e_":"e̠","*n":"ɲ","b*":"ɓ","B*":"Ɓ","d*":"ɗ","D*":"Ɗ","*N":"Ɲ","U1":"Ù","U2":"Ú","U3":"Ū","U5":"Û","U7":"Ǔ","I1":"Ì","I2":"Í","I3":"Ī","I5":"Î","I7":"Ǐ","AI1":"Ɛ̀","AI2":"έ","AI3":"Ɛ̄","AI5":"Ɛ̂","EU1":"Ə̀","EU2":"Ə́","EU3":"Ə̄","EU5":"Ə̂","a~":"ã","i~":"ĩ","u~":"ũ","e~":"ẽ","o~":"õ","ai~":"ɛ̃","o*~":"ɔ̃","af~":"ɑ̃","eq.":"=","pluss":"+","i-":"ɨ","i-1":"ɨ̀","i-2":"ɨ́","i-3":"ɨ̄","i-7":"ɨ̌","i-5":"ɨ̂","uu":"ʉ",
  "ŋ1":"ŋ̀", "ŋ2":"ŋ́", "ŋ3":"ŋ̄", "ŋ5":"ŋ̂", "ŋ7":"ŋ̌", "Ɔ11":"Ɔ̀Ɔ̀", "Ɔ12":"Ɔ̌", "Ɔ13":"Ɔ᷅",
  "Ɔ21":"Ɔ̂", "Ɔ22":"Ɔ́Ɔ́", "Ɔ23":"Ɔ᷇", "Ɔ32":"Ɔ᷄", "Ɔ33":"Ɔ̄Ɔ̄", "Ɔ̀1":"Ɔ̀Ɔ̀", "Ɔ̀2":"Ɔ̌", "Ɔ̀3":"Ɔ᷅",
  "Ɔ́1":"Ɔ̂", "Ɔ́2":"Ɔ́Ɔ́", "Ɔ́3":"Ɔ᷇", "Ɔ̄2":"Ɔ᷄", "Ɔ̄3":"Ɔ̄Ɔ̄", "Ə1":"Ə̀", "Ə11":"Ə̀Ə̀", "Ə12":"Ə̌",
  "Ə13":"Ə᷅", "Ə2":"Ə́", "Ə21":"Ə̂", "Ə22":"Ə́Ə́", "Ə23":"Ə᷇", "Ə3":"Ə̄", "Ə32":"Ə᷄", "Ə33":"Ə̄Ə̄",
  "Ə5":"Ə̂", "Ə7":"Ə̌", "Ə̀1":"Ə̀Ə̀", "Ə̀2":"Ə̌", "Ə̀3":"Ə᷅", "Ə́1":"Ə̂", "Ə́2":"Ə́Ə́", "Ə́3":"Ə᷇",
  "Ə̄2":"Ə᷄", "Ə̄3":"Ə̄Ə̄", "Ɛ1":"Ɛ̀", "Ɛ11":"Ɛ̀Ɛ̀", "Ɛ12":"Ɛ̌", "Ɛ13":"Ɛ᷅", "Ɛ2":"Ɛ́", "Ɛ21":"Ɛ̂",
  "Ɛ22":"Ɛ́Ɛ́", "Ɛ23":"Ɛ᷇", "Ɛ3":"Ɛ̄", "Ɛ32":"Ɛ᷄", "Ɛ33":"Ɛ̄Ɛ̄", "Ɛ5":"Ɛ̂", "Ɛ7":"Ɛ̌", "Ɛ̀1":"Ɛ̀Ɛ̀",
  "Ɛ̀2":"Ɛ̌", "Ɛ̀3":"Ɛ᷅", "Ɛ́1":"Ɛ̂", "Ɛ́2":"Ɛ́Ɛ́", "Ɛ́3":"Ɛ᷇", "Ɛ̄2":"Ɛ᷄", "Ɛ̄3":"Ɛ̄Ɛ̄", "Ɨ1":"Ɨ̀",
  "Ɨ2":"Ɨ́", "Ɨ3":"Ɨ̄", "Ɨ5":"Ɨ̂", "Ɨ7":"Ɨ̌", "Ʉ1":"Ʉ̀", "Ʉ11":"Ʉ̀Ʉ̀", "Ʉ12":"Ʉ̌", "Ʉ13":"Ʉ᷅",
  "Ʉ2":"Ʉ́", "Ʉ21":"Ʉ̂", "Ʉ22":"Ʉ́Ʉ́", "Ʉ23":"Ʉ᷇", "Ʉ3":"Ʉ̄", "Ʉ32":"Ʉ᷄", "Ʉ33":"Ʉ̄Ʉ̄", "Ʉ5":"Ʉ̂",
  "Ʉ7":"Ʉ̌", "Ʉ̀1":"Ʉ̀Ʉ̀", "Ʉ̀2":"Ʉ̌", "Ʉ̀3":"Ʉ᷅", "Ʉ́1":"Ʉ̂", "Ʉ́2":"Ʉ́Ʉ́", "Ʉ́3":"Ʉ᷇", "Ʉ̄2":"Ʉ᷄",
  "Ʉ̄3":"Ʉ̄Ʉ̄", "ɑ11":"ɑ̀ɑ̀", "ɑ12":"ɑ̌", "ɑ13":"ɑ᷅", "ɑ21":"ɑ̂", "ɑ22":"ɑ́ɑ́", "ɑ23":"ɑ᷇", "ɑ32":"ɑ᷄",
  "ɑ33":"ɑ̄ɑ̄", "ɔ11":"ɔ̀ɔ̀", "ɔ12":"ɔ̌", "ɔ13":"ɔ᷅", "ɔ21":"ɔ̂", "ɔ22":"ɔ́ɔ́", "ɔ23":"ɔ᷇", "ɔ32":"ɔ᷄",
  "ɔ33":"ɔ̄ɔ̄", "ə11":"ə̀ə̀", "ə12":"ə̌", "ə13":"ə᷅", "ə21":"ə̂", "ə22":"ə́ə́", "ə23":"ə᷇", "ə32":"ə᷄",
  "ə33":"ə̄ə̄", "ɛ1":"ɛ̀", "ɛ11":"ɛ̀ɛ̀", "ɛ12":"ɛ̌", "ɛ13":"ɛ᷅", "ɛ2":"ɛ́", "ɛ21":"ɛ̂", "ɛ22":"ɛ́ɛ́",
  "ɛ23":"ɛ᷇", "ɛ3":"ɛ̄", "ɛ32":"ɛ᷄", "ɛ33":"ɛ̄ɛ̄", "ɛ5":"ɛ̂", "ɛ7":"ɛ̌", "ɛ́1":"ɛ̂", "ɛ́2":"ɛ́ɛ́",
  "ɛ́3":"ɛ᷇", "ʉ11":"ʉ̀ʉ̀", "ʉ12":"ʉ̌", "ʉ13":"ʉ᷅", "ʉ21":"ʉ̂", "ʉ22":"ʉ́ʉ́", "ʉ23":"ʉ᷇", "ʉ32":"ʉ᷄",
  "ʉ33":"ʉ̄ʉ̄", "Ɑ1":"Ɑ̀", "Ɑ11":"Ɑ̀Ɑ̀", "Ɑ12":"Ɑ̌", "Ɑ13":"Ɑ᷅", "Ɑ2":"Ɑ́", "Ɑ21":"Ɑ̂", "Ɑ22":"Ɑ́Ɑ́",
  "Ɑ23":"Ɑ᷇", "Ɑ3":"Ɑ̄", "Ɑ32":"Ɑ᷄", "Ɑ33":"Ɑ̄Ɑ̄", "Ɑ5":"Ɑ̂", "Ɑ7":"Ɑ̌", "Ɑ̀1":"Ɑ̀Ɑ̀", "Ɑ̀2":"Ɑ̌",
  "Ɑ̀3":"Ɑ᷅", "Ɑ́1":"Ɑ̂", "Ɑ́2":"Ɑ́Ɑ́", "Ɑ́3":"Ɑ᷇", "Ɑ̄2":"Ɑ᷄", "Ɑ̄3":"Ɑ̄Ɑ̄", "ⱭⱭ1":"Ɑ̀Ɑ̀", "ⱭⱭ2":"Ɑ́Ɑ́",
  "ⱭⱭ3":"Ɑ̄Ɑ̄"
};

class ClafricaEngine {
  constructor(mapping = CLAFRICA_DATA) {
    this._tokenMap = {};
    this._phraseMap = {};
    for (const [k, v] of Object.entries(mapping)) {
      (k.includes(' ') ? this._phraseMap : this._tokenMap)[k] = v;
    }
    this._keysSorted = Object.keys(this._tokenMap)
      .sort((a, b) => b.length - a.length || a.localeCompare(b));
    const unicodeToneKeys = this._keysSorted.filter(key => !ClafricaEngine._isAscii(key) && /[0-9]$/.test(key));
    this._unicodeTones = unicodeToneKeys.length
      ? new RegExp('(?:' + unicodeToneKeys.map(key => key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![0-9])', 'gu')
      : null;
    this._ambiguous = new Set(
      this._keysSorted.filter(k =>
        this._keysSorted.some(o => o.length > k.length && o.startsWith(k))
      )
    );
    this._composableTones = new Set(this._keysSorted.filter(key =>
      this._ambiguous.has(key) && /[12357]$/.test(key) && this._keysSorted.every(next =>
        next.length <= key.length || !next.startsWith(key) ||
        this._tokenMap[this._tokenMap[key] + next.slice(key.length)] === this._tokenMap[next]
      )
    ));
    this._phrasePatterns = Object.entries(this._phraseMap)
      .filter(([key]) => !/af{1,2} $/u.test(key))
      .sort((a, b) => b[0].length - a[0].length)
      .map(([k, v]) => [new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), v]);
  }

  static _isAscii(s) {
    for (let i = 0; i < s.length; i++) {
      if (s.charCodeAt(i) > 0x7F) return false;
    }
    return true;
  }

  static _split(text) {
    const out = [];
    const re = /\s+/g;
    let i = 0, m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > i) out.push(text.slice(i, m.index));
      out.push(m[0]);
      i = m.index + m[0].length;
    }
    if (i < text.length) out.push(text.slice(i));
    return out.length ? out : [''];
  }

  _resolve(token) {
    if (!token) return null;
    if (token in this._tokenMap) return token;
    if (ClafricaEngine._isAscii(token)) {
      const lower = token.toLowerCase();
      if (lower !== token && lower in this._tokenMap) return lower;
    }
    return null;
  }

  _hasLiteralAlpha(token) {
    return !clafricaExplicitShortcut.test(token) && /af{1,2}(?![f12357~])/iu.test(token) &&
      !/^[\p{Ps}\p{Pi}"']*(?:af{1,2}|\.{1,2}af)[\p{Pe}\p{Pf}.,!?;:"']*$/iu.test(token);
  }

  _applyPhraseMappings(text) {
    let result = text;
    let changed = true;
    while (changed) {
      changed = false;
      for (const [pat, repl] of this._phrasePatterns) {
        pat.lastIndex = 0;
        const nxt = result.replace(pat, repl);
        if (nxt !== result) { result = nxt; changed = true; break; }
      }
    }
    return result;
  }

  _applyCompositional(token, marked = clafricaExplicitShortcut.test(token)) {
    if (!token) return token;
    if (!marked && !ClafricaEngine._isAscii(token)) return this.applyUnicodeTones(token);
    let result = token;
    let changed = true;
    while (changed) {
      changed = false;
      for (const key of this._keysSorted) {
        if (key.length > result.length || !result.includes(key)) continue;
        const nxt = result.split(key).join(this._tokenMap[key]);
        if (nxt !== result) { result = nxt; changed = true; break; }
      }
    }
    return result;
  }

  _applyToken(token) {
    if (!token || this._hasLiteralAlpha(token)) return token;
    const direct = this._resolve(token);
    if (direct) return this._tokenMap[direct];
    for (const re of [/^([a-zA-Z]+\*?)([1-9])([1-9])$/, /^([a-zA-Z]+\*?)([1-9])$/]) {
      const m = token.match(re);
      if (m) {
        const resolved = this._resolve(m.slice(1).join(''));
        if (resolved) return this._tokenMap[resolved];
      }
    }
    return this._applyCompositional(token);
  }

  applyUnicodeTones(text) {
    return this._unicodeTones ? text.replace(this._unicodeTones, key => this._tokenMap[key]) : text;
  }

  _longestTrailingExactKey(token) {
    let best = null;
    for (let i = 0; i < token.length; i++) {
      const suffix = token.slice(i);
      if (this._resolve(suffix) && (best === null || suffix.length > best.length)) best = suffix;
    }
    return best;
  }

  _longestTrailingPrefix(token) {
    let best = null;
    const lo = token.toLowerCase();
    for (let i = 0; i < token.length; i++) {
      const suffix = token.slice(i);
      const suffixLo = lo.slice(i);
      const asciiS = ClafricaEngine._isAscii(suffix);
      if (this._keysSorted.some(k =>
        k.startsWith(suffix) || (asciiS && ClafricaEngine._isAscii(k) && k.toLowerCase().startsWith(suffixLo))
      )) {
        if (best === null || suffix.length > best.length) best = suffix;
      }
    }
    return best;
  }

  _ambiguousTrailingSuffix(token) {
    let best = null;
    for (let i = 0; i < token.length; i++) {
      const suffix = token.slice(i);
      const canonical = this._resolve(suffix);
      if (canonical && this._ambiguous.has(canonical) && (best === null || suffix.length > best.length)) best = suffix;
    }
    return best;
  }

  _applyLive(token, immediateTones) {
    if (!token || this._hasLiteralAlpha(token)) return token;
    const marked = clafricaExplicitShortcut.test(token);
    const canApply = key => !this._ambiguous.has(key) || (immediateTones && this._composableTones.has(key));
    const canonical = this._resolve(token);
    if (canonical) return canApply(canonical) ? this._tokenMap[canonical] : token;
    const exactKey = this._longestTrailingExactKey(token);
    const exactCanonical = exactKey ? this._resolve(exactKey) : null;
    if (exactKey && exactCanonical && canApply(exactCanonical)) {
      return this._applyCompositional(token.slice(0, -exactKey.length), marked) + this._tokenMap[exactCanonical];
    }
    const amb = this._ambiguousTrailingSuffix(token);
    if (amb) return this._applyCompositional(token.slice(0, -amb.length), marked) + amb;
    const prefix = this._longestTrailingPrefix(token);
    if (prefix) return this._applyCompositional(token.slice(0, -prefix.length), marked) + prefix;
    return this._applyToken(token);
  }

  _finalizeToken(token) {
    if (!token || this._hasLiteralAlpha(token)) return token;
    const marked = clafricaExplicitShortcut.test(token);
    let current = token;
    let changed = true;
    while (changed) {
      changed = false;
      const exactKey = this._longestTrailingExactKey(current);
      const exactCanonical = exactKey ? this._resolve(exactKey) : null;
      if (exactKey && exactCanonical) {
        const nxt = this._applyCompositional(current.slice(0, -exactKey.length), marked) + this._tokenMap[exactCanonical];
        if (nxt !== current) { current = nxt; changed = true; continue; }
      }
      const mapped = this._applyToken(current);
      if (mapped !== current) { current = mapped; changed = true; }
    }
    return current;
  }

  applyMapping(text, preserveAmbiguousTrailing = false, immediateTones = false) {
    if (!text) return text;
    text = this._applyPhraseMappings(text);
    const segments = ClafricaEngine._split(text);
    const trailing = (text && !/\s$/.test(text)) ? segments.length - 1 : -1;
    return segments.map((seg, i) => {
      if (/^\s+$/.test(seg)) return seg;
      return (preserveAmbiguousTrailing && i === trailing) ? this._applyLive(seg, immediateTones) : this._applyToken(seg);
    }).join('');
  }

  finalizeInput(text) {
    if (!text) return text;
    text = this._applyPhraseMappings(text);
    return ClafricaEngine._split(text)
      .map(seg => /^\s+$/.test(seg) ? seg : this._finalizeToken(seg))
      .join('');
  }
}

const _clafrica = new ClafricaEngine();

function clafrica_apply_mapping(text, preserveAmbiguousTrailing = false) {
  return _clafrica.applyMapping(text, preserveAmbiguousTrailing);
}

function clafrica_finalize(text) {
  return _clafrica.finalizeInput(text);
}

const clafricaBoundFields = new WeakMap();
const clafricaEditingFields = new WeakSet();
const clafricaToneCarets = new WeakMap();

function notifyClafricaShortcut(field, typed, suggested) {
  if (field.hasAttribute("data-review-clafrica") && typed !== suggested) {
    field.dispatchEvent(new CustomEvent("clafrica-shortcut", {detail:{typed, suggested}}));
  }
}

function clafricaApplyEditedTone(field, event) {
  const caret = field.selectionEnd;
  const lastCaret = clafricaToneCarets.get(field);
  clafricaToneCarets.set(field, caret);
  if (event.isComposing || event.inputType !== 'insertText' || !/^[12357]$/u.test(event.data) ||
      caret !== field.selectionStart || /[0-9]/u.test(field.value.charAt(caret))) return false;
  const prefix = field.value.slice(0, caret).match(/\S+$/u)?.[0] || '';
  const suffix = _clafrica._longestTrailingExactKey(prefix);
  if (!suffix || !/^[aeiouɑəɛεɔʉɨ]/iu.test(suffix.normalize('NFD'))) return false;
  const revisiting = caret < field.value.length || lastCaret !== caret - 1;
  if (!revisiting && !/^[iɑ][12357]$/iu.test(suffix)) return false;
  const after = field.value.slice(caret);
  const wordTail = after.match(/^\S*/u)[0];
  if (/(?:\/\/|@)/u.test(prefix + wordTail)) return false;
  const tone = _clafrica.finalizeInput(suffix);
  const start = caret - suffix.length;
  clafricaReplaceText(field, field.value.slice(0, start) + tone + after,
    start + tone.length, start + tone.length);
  notifyClafricaShortcut(field, suffix, tone);
  return true;
}


function clafricaReplaceText(field, value, start = field.selectionStart, end = field.selectionEnd) {
  const previous = field.value;
  if (previous === value) return;
  const direction = field.selectionDirection;
  const active = document.activeElement;
  if (field.isConnected && !field.readOnly && !field.disabled && typeof document.execCommand === 'function') {
    let first = 0;
    let oldEnd = previous.length;
    let newEnd = value.length;
    while (first < oldEnd && first < newEnd && previous[first] === value[first]) first++;
    while (oldEnd > first && newEnd > first && previous[oldEnd - 1] === value[newEnd - 1]) {
      oldEnd--;
      newEnd--;
    }
    if (first && /[\uD800-\uDBFF]/.test(previous[first - 1])) first--;
    if (oldEnd < previous.length && /[\uDC00-\uDFFF]/.test(previous[oldEnd])) {
      oldEnd++;
      newEnd++;
    }
    const replacement = value.slice(first, newEnd);
    const silenceInternalInput = event => {
      if (event.target === field) event.stopImmediatePropagation();
    };
    clafricaEditingFields.add(field);
    document.addEventListener('input', silenceInternalInput, true);
    try {
      if (active !== field) field.focus({preventScroll: true});
      field.setSelectionRange(first, oldEnd);
      // The browser records this edit for undo/redo. Assigning .value would clear its history.
      document.execCommand(replacement ? 'insertText' : 'delete', false, replacement);
    } catch {
      // Fall back to the text field setter when native editing is unavailable.
    } finally {
      document.removeEventListener('input', silenceInternalInput, true);
      if (active && active !== field) {
        if (active === document.body) field.blur();
        else active.focus({preventScroll: true});
      }
      clafricaEditingFields.delete(field);
    }
  }
  if (field.value !== value) field.value = value;
  field.setSelectionRange(start, end, direction);
  if (clafricaToneCarets.has(field)) clafricaToneCarets.set(field, end);
}

const clafricaExplicitShortcut = /(?:(?:af|[aeiouɑəɛεɔʉɨŋmn\p{M}])(?:1[123]|2[123]|3[23]|[12357])(?!\d)|[nobd]\*|\*n|[ui]-(?=$|[.!?,;])|[aeiou]~|\.\.[a-z])/iu;
const clafricaAlphaShortcut = /^[\p{Ps}\p{Pi}"']*aff?[123]?[\p{Pe}\p{Pf}.,!?;:"']*$/u;

function hasClafricaShortcut(word) {
  return clafricaAlphaShortcut.test(word) || clafricaExplicitShortcut.test(word) ||
    (/[12357]/u.test(word) && _clafrica.applyUnicodeTones(word) !== word);
}

function clafrica_map_explicit(text, transform = clafrica_finalize) {
  return text.replace(/\S+/gu, word => /(?:\/\/|@)/u.test(word) || !hasClafricaShortcut(word)
    ? word : transform(word));
}

function bindClafricaField(field, {mixed = false, preserveOriginal = false, liveShortcuts = false, immediateTones = false} = {}) {
  if (clafricaBoundFields.has(field)) return clafricaBoundFields.get(field);
  if (field.dataset) field.dataset.clafricaBound = mixed ? "mixed" : "nufi";
  if (!mixed || /^(?:fmp|nnz)(?:-|$)/i.test(field.lang)) field.spellcheck = false;
  if (!document.querySelector('link[data-clafrica-controls]')) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/practice/clafrica-input.css';
    css.dataset.clafricaControls = '';
    document.head.append(css);
  }
  const label = document.createElement('label');
  label.className = 'clafrica-control';
  const toggle = document.createElement('input');
  toggle.type = 'checkbox';
  toggle.defaultChecked = true;
  if (field.id) toggle.setAttribute('aria-controls', field.id);
  label.append(toggle, ' Clafrica');
  (field.closest('label') || field).insertAdjacentElement('afterend', label);
  const originalText = typeof preserveOriginal === "string" ? preserveOriginal : preserveOriginal ? field.value : "";
  const original = new Set(originalText.match(/\S+/gu) || []);
  const mapActive = prefix => _clafrica.applyUnicodeTones(
    liveShortcuts ? _clafrica.applyMapping(prefix, true, immediateTones) : prefix
  );

  function convert(live = false) {
    if (!toggle.checked) return field.value;
    const positions = [field.selectionStart, field.selectionEnd];
    const adjusted = [...positions];
    const value = field.value.replace(/\S+/gu, (word, start) => {
      if (original.has(word) || /(?:\/\/|@)/u.test(word) ||
          (mixed && !hasClafricaShortcut(word))) return word;
      const end = start + word.length;
      const active = live && positions[1] > start && positions[1] <= end;
      // Keep ambiguous shortcuts intact until the user finishes typing them.
      const caret = positions[1] - start;
      const mapped = active
        ? mapActive(word.slice(0, caret)) + word.slice(caret)
        : mixed ? clafrica_map_explicit(word) : clafrica_finalize(word);
      if (mapped !== word && hasClafricaShortcut(word)) notifyClafricaShortcut(field, word, mapped);
      positions.forEach((position, index) => {
        if (position >= end) adjusted[index] += mapped.length - word.length;
        else if (position > start && mapped !== word) {
          const prefix = word.slice(0, position - start);
          const converted = active ? mapActive(prefix) : clafrica_apply_mapping(prefix, true);
          adjusted[index] += converted.length - prefix.length;
        }
      });
      return mapped;
    });
    if (value !== field.value) clafricaReplaceText(field, value, ...adjusted);
    return value;
  }
  field.addEventListener('input', event => {
    if (event.isComposing || event.inputType?.startsWith('history')) return;
    if (toggle.checked && clafricaApplyEditedTone(field, event)) return;
    convert(event.inputType !== 'insertFromPaste');
  }, true);
  field.addEventListener('compositionend', () => convert(true), true);
  field.addEventListener('blur', () => {
    if (clafricaEditingFields.has(field)) return;
    const previous = field.value;
    setTimeout(() => {
      if (document.activeElement === field || field.value !== previous) return;
      if (convert() !== previous) field.dispatchEvent(new Event('input', {bubbles: true}));
    }, 0);
  });
  field.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) convert();
  }, true);
  field.form?.addEventListener('submit', () => convert(), true);
  convert.control = label;
  clafricaBoundFields.set(field, convert);
  return convert;
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    for (const field of document.querySelectorAll('textarea[data-clafrica], input[data-clafrica]')) {
      if (field.readOnly || field.disabled) continue;
      bindClafricaField(field, {
        mixed: field.dataset.clafrica !== 'nufi',
        preserveOriginal: field.value !== '',
        liveShortcuts: field.hasAttribute('data-clafrica-live'),
      });
    }
    if (typeof mountNufiPracticeDictation === 'function') mountNufiPracticeDictation();
    else {
      const mic = document.createElement('script');
      mic.src = '/nufi-result-review/nufi-live-mic.js?v=clafrica-themes';
      document.head.append(mic);
    }
  });
}
