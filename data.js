'use strict'
const site = 'forma.academy.20261231'
const types = [
  '全部課程|All courses|すべて',
  '視覺設計|Visual design|ビジュアル',
  '排版設計|Layout|レイアウト',
  '動態與數據|Motion & data|動きとデータ',
]
const courses = [
  [
    1,
    '色彩搭配的黃金比例|A palette in balance|配色の黄金比',
    '用 60・30・10 的色彩比例，練習讓畫面有主次，讓視線找到重點。|Build a clear visual hierarchy with the 60/30/10 rule of color.|60・30・10 の比率で色を配分し、視線を主役に導きます。',
    '把三個色塊從等寬調成 60%、30%、10%。大面積淡紫色決定氣氛，深色建立結構，少量橘紅色引導到按鈕。這是分配視覺面積的起點，並非固定色票數。|Three equal blocks become 60%, 30% and 10%. Lavender sets the mood, dark ink gives structure and a small orange accent draws the eye to the button. These ratios describe areas, not the number of swatches.|同じ幅の三色を 60%、30%、10% に変えます。薄紫が雰囲気を作り、濃色が構造を示し、少量のオレンジがボタンに視線を集めます。これは色数ではなく面積の目安です。',
    '畫十格，六格塗底色、三格塗輔色、一格塗強調色。把強調色放在唯一的主要動作，再用灰階檢查文字是否易讀。|Draw ten tiles. Fill six with the base, three with a supporting color and one with the accent. Use the accent on a single action and check text contrast in grayscale.|10 マスを背景 6、補助色 3、強調色 1 に塗ります。主な操作にだけ強調色を使い、グレースケールで文字を確認しましょう。',
    ['比例描述的是顏色面積。|The ratios describe color area.|比率は色の面積を表す。', 1],
    ['主要按鈕要用 60% 的面積。|The main button must cover 60%.|主ボタンは必ず 60% を占める。', 0],
    ['灰階可協助檢查明暗。|Grayscale helps check light and dark.|グレーで明暗を確認できる。', 1],
  ],
  [
    2,
    '版面設計的格線系統|Grid systems for layouts|グリッドで整える紙面',
    '從六欄格線開始，把零散的圖文整理成清晰版面。|Align scattered content on a six-column grid.|6 列のグリッドで情報を整理します。',
    '六欄各寬 110，欄距為 20。兩欄的物件包含中間的欄距，所以寬為 240。影片中的三個色塊先對齊左側基準，再由右側插圖平衡畫面。|Six 110-unit columns have 20-unit gutters. Two columns span 240 including the gap. The three blocks align on a shared left edge, balanced by the image on the right.|幅 110 の 6 列に間隔 20。2 列分は間隔を含めて 240 です。色面の左端をそろえ、右の図でバランスを取ります。',
    '用三欄寬的標題和兩欄寬的說明排一張海報。讓它們共用左緣，窄版改為一欄並保留外邊距。|Place a three-column heading above a two-column caption. Align their left edges. Collapse to one column on a phone and keep outer margins.|3 列幅の見出しと 2 列幅の説明の左端をそろえます。スマホでは余白を保って 1 列にします。',
    ['兩欄含欄距只需 220。|Two columns including the gap span 220.|間隔込みの 2 列幅は 220。', 0],
    ['不同寬度可共用左緣。|Different widths can share a left edge.|幅が違っても左端をそろえられる。', 1],
    ['窄版可減少欄數。|A narrow layout can use fewer columns.|狭い画面では列数を減らせる。', 1],
  ],
  [
    1,
    '留白與視覺重心|Space and focus|余白と視線の中心',
    '用簡單幾何圖形掌握空間與主角的關係。|Create emphasis by spacing simple shapes.|図形の間隔で主役を引き立てます。',
    '八個圓往外移動時，中間的負空間變大。橘色圓即使一開始較小，也能因隔離而醒目。留白可以有顏色。|Eight circles move apart to create negative space. The small orange circle stands out through isolation. Empty space can have color.|8 つの円が外に移動し、中央に余白が生まれます。小さな円も離すと目立ちます。余白は白とは限りません。',
    '在紙上畫九個同樣的點，把八個移到一起。瞇起眼睛看，記下第一眼看見的那一個，再換位置。|Draw nine identical dots and group eight together. Squint, note which dot you see first, then change positions.|同じ点を 9 つ描き、8 つをまとめます。目を細めて最初に見える点を記し、配置を変えます。',
    ['留白一定是白色。|Negative space must be white.|余白は白に限る。', 0],
    ['隔離可強調小物件。|Isolation can emphasize small objects.|離すと小さな物も強調できる。', 1],
    [
      '圓往外移時中央留白縮小。|The center shrinks as dots move apart.|円を外に移すと中央の余白は減る。',
      0,
    ],
  ],
  [
    3,
    '讓長條圖說實話|Honest bar charts|伝わる棒グラフ',
    '辨識基準線如何影響讀者對差距的判斷。|See how a baseline changes perceived differences.|基準線が差の見え方に与える影響を学びます。',
    '讀值 80 與 90 不變。基準從 70 降到 0，柱高由 10 比 20 變成 80 比 90。用長度比較數量的長條圖通常要從零開始。|Values stay at 80 and 90. Moving the baseline from 70 to 0 changes the heights from 10 versus 20 to 80 versus 90. A bar chart comparing magnitude should normally start at zero.|値は 80 と 90 のまま。基準を 70 から 0 にすると長さは 10 対 20 から 80 対 90 に変わります。量を長さで比べる棒は通常ゼロから始めます。',
    '用零基準畫出兩個數值。直接標示差距 10，並註明單位及期間，避免只靠顏色傳達資訊。|Plot both from zero. Label the difference of 10, the unit and period. Avoid relying on color alone.|ゼロから棒を描き、差の 10、単位、期間を記入します。色だけに頼らず伝えましょう。',
    ['兩個數值相差 10。|The difference is 10.|差は 10 である。', 1],
    ['90 是 80 的兩倍。|90 is twice 80.|90 は 80 の 2 倍である。', 0],
    [
      '改變基準可能誇大差距。|An altered baseline can exaggerate a gap.|基準の変更で差が誇張されることがある。',
      1,
    ],
  ],
  [
    2,
    '文字的層次與節奏|Type hierarchy|文字の階層とリズム',
    '用字級、粗細和間距建立閱讀順序。|Set a reading order with size, weight and spacing.|文字の大きさや太さ、間隔で読む順番を作ります。',
    '三行文字原本都是 65 px。放大標題、縮小內文後，視線更容易分辨主從。數字只是投影片示範，閱讀距離不同就需要重新調整。|All three lines begin at 65 px. Enlarging the title and reducing the body clarifies the order. The values are for a slide, so adjust them for viewing distance.|3 行はすべて 65 px から始まります。見出しを大きくすると読む順番が明確になります。数値はスライド用で、距離に合わせて調整します。',
    '找一篇短文，先只用一種字體、三個字級，排出標題、小標和內文。縮小預覽，確認標題仍最醒目。|Use one typeface in three sizes for a title, subhead and body. Zoom out and check which text leads.|一つの書体と 3 段階の大きさで、題名、小見出し、本文を配置し、縮小して確かめます。',
    ['每個層級一定要換字體。|Every level needs another typeface.|階層ごとに別の書体が必須。', 0],
    ['字級能幫助辨別標題。|Scale can signal a heading.|大きさで見出しを示せる。', 1],
    ['投影片字級適用所有裝置。|Slide sizes suit every device.|スライドの文字サイズは全端末に合う。', 0],
  ],
  [
    3,
    '動態設計的緩入緩出|Easing in motion|動きのイージング',
    '分析同時起跑的兩個圓如何呈現不同速度感。|Compare two paths with the same duration.|同じ時間で動く二つの円を比べます。',
    '上方圓等速移動，下方圓慢慢加速再減速。小點表示等時間間隔的位置，越密集代表移動越慢。兩圓同時抵達。|The top circle travels at constant speed. The lower one accelerates and slows. Dots mark equal time steps, so close dots mean slower motion. Both arrive together.|上は等速、下は加速して減速します。点は等しい時間ごとの位置です。密なほど遅く、二つは同時に到着します。',
    '畫兩條等長路徑，各標十段。第一條等分，第二條兩端密、中間疏。比較滑動選單適合哪個節奏，也預備減少動態的版本。|Mark ten intervals on each of two paths. Space one evenly and cluster marks near the ends of the other. Compare menu transitions and plan a reduced-motion option.|同じ長さの線を一つは等分し、もう一つは両端を密に分けます。メニューの動きを比較し、動きを減らす設定も考えます。',
    ['上方圓等速移動。|The top circle moves steadily.|上の円は等速で動く。', 1],
    [
      '等時間的小點越密速度越快。|Closer time samples mean faster movement.|同じ時間で点が密なほど速い。',
      0,
    ],
    [
      '不同速度曲線可同時抵達。|Different curves can finish together.|異なる速度の変化でも同時に着く。',
      1,
    ],
  ],
].map(([type, title, desc, learn, exercise, ...quiz], i) => ({
  id: String(i + 1),
  type,
  title,
  desc,
  learn,
  exercise,
  quiz,
  art: i + 1,
  builtin: true,
  rev: 1,
}))
const initial = () => ({ custom: [], hidden: [], saved: [], study: {} })
