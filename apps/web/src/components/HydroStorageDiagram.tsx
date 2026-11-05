export default function HydroStorageDiagram({mode}:{mode:'reservoir'|'charge'|'discharge'}) {
 const charge=mode==='charge',dam=mode==='reservoir';
 return <svg className="hydro-storage-diagram" viewBox="0 0 440 480" role="img" aria-label={dam?'ダムの高い貯水池から、水が水車を通って下流へ流れ、軸につながった発電機を回す':charge?'電気で電動機とポンプを回し、下部貯水池の水を上部貯水池へくみ上げる':'上部貯水池の水が水車を回し、軸につながった発電機で電気をつくり、下部貯水池へ流れる'}>
 <path d="M8 145 L8 460 H432 V437 L235 420 L210 145 Z" fill="#dce8d4"/>
 <path d="M25 63 V140 H175 V63" fill="#e8f4f8" stroke="#6d8c9b" strokeWidth="5"/><path d="M28 94 H172 V137 H28Z" fill="#74bed5"/>
 <path d="M175 62 L205 150 H175Z" fill="#8499a1"/><text x="103" y="40" textAnchor="middle">{dam?'高い場所の貯水池':'上部貯水池'}</text><text x="238" y="115" textAnchor="middle">ダム</text>
 <path d="M160 126 V290 H200 V400 H295" fill="none" stroke="#6e9bad" strokeWidth="18"/><path d="M160 126 V290 H200 V400 H295" fill="none" stroke="#b9e5f2" strokeWidth="10"/>
 <path d={charge?'M130 240 V170 l-10 12 m10-12 l10 12':'M130 170 V240 l-10-12 m10 12 l10-12'} fill="none" stroke="#2885ad" strokeWidth="6"/>
 <text x="65" y="205" textAnchor="middle">{charge?'上へ':'下へ'}</text><text x="65" y="235" textAnchor="middle">水が流れる</text>
 <circle cx="200" cy="290" r="34" fill="#edf7fa" stroke="#47778c" strokeWidth="4"/>{[0,60,120,180,240,300].map(a=><path key={a} d="M200 290 l-7-23 17 8Z" fill="#5f99ad" transform={`rotate(${a} 200 290)`}/>)}
 <path d="M200 290 H320" stroke="#777f82" strokeWidth="9"/><text x="265" y="275" textAnchor="middle">軸</text><rect x="310" y="253" width="108" height="73" rx="12" fill="#f5dfa1" stroke="#a08542" strokeWidth="3"/><text x="364" y="297" textAnchor="middle">{charge?'電動機':'発電機'}</text>
 <text x="200" y="348" textAnchor="middle">{charge?'ポンプ（水車）':'水車'}</text>
 <path d={charge?'M365 175 V230 l-9-12 m9 12 l9-12':'M365 230 V175 l-9 12 m9-12 l9 12'} stroke="#bd862b" strokeWidth="5" fill="none"/><text x="365" y="158" textAnchor="middle">{charge?'電気を使う':'電気をつくる'}</text>
 <path d="M282 365 V432 H424 V365" fill="#e8f4f8" stroke="#6d8c9b" strokeWidth="5"/><path d="M285 393 H421 V429 H285Z" fill="#74bed5"/><text x="350" y="462" textAnchor="middle">{dam?'低い場所の川':'下部貯水池'}</text>
 </svg>;
}
