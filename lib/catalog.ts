import books from './textbooks.json';
export {books};
export const portal='https://jc.pep.com.cn/';
export function candidates(binding:any,subject:string){
 if(binding?.version!=='人教版')return [];
 return books.filter(b=>b.subject===subject&&b.grade===binding.grade&&b.term===binding.term&&b.system===(binding.system||'义务教育（六三学制）'));
}
export function selectedBook(binding:any,subject:string){return candidates(binding,subject).find(b=>b.id===binding?.textbookIds?.[subject]);}
export function suggestedBook(binding:any,subject:string){const list=candidates(binding,subject);return selectedBook(binding,subject)||(list.length===1?list[0]:undefined);}
export const guides:Record<string,{label:string,source:string,chapters:{title:string,topics:string[],note:string,example:string}[]} >={
 '1321001101241':{label:'2024 年修订版 · 主目录与原创学习导读',source:'https://www.renjiaoshe.com/jiaocai/3258.html',chapters:[
 {title:'第一章 有理数',topics:['正数和负数','数轴','相反数','绝对值','有理数的大小比较'],note:'先建立数轴：方向、原点与单位长度缺一不可。绝对值表示到原点的距离，不能用来判断一个数的正负。',example:'−5 的绝对值是 5，相反数是 5；−5 < −2，因为它在数轴上更靠左。'},
 {title:'第二章 有理数的运算',topics:['有理数的加减乘除','乘方','科学记数法','近似数'],note:'先确定运算顺序，再判断符号。带括号的负数乘方与负号放在乘方外面不同。',example:'(−3)² = 9，而 −3² = −9；36 000 = 3.6 × 10⁴。'},
 {title:'第三章 代数式',topics:['列代数式','代数式的值'],note:'用字母表达数量关系，再把具体数值代入。字母代表的量及单位需要先说清楚。',example:'每本笔记本 a 元，买 4 本再支付 3 元运费：费用为 4a + 3 元；a = 6 时为 27 元。'},
 {title:'第四章 整式的加减',topics:['整式','合并同类项','去括号'],note:'同类项的字母和对应指数相同。合并时只合并系数；括号前是负号时，去括号要逐项变号。',example:'3x − (2x − 5) = 3x − 2x + 5 = x + 5。'},
 {title:'第五章 一元一次方程',topics:['等式的性质','一元一次方程','实际问题与方程'],note:'找相等关系，设未知数、列方程、求解，最后代回原情境检查。等式两边除以同一个数时，这个数不能为零。',example:'3x + 7 = 22，两边减 7 得 3x = 15，再除以 3 得 x = 5。代回：15 + 7 = 22。'},
 {title:'第六章 几何图形初步',topics:['立体图形与平面图形','直线射线线段','角','余角和补角'],note:'区分直线、射线与线段是否有端点、是否可度量。判断余角、补角看角度之和，不要求位置相邻。',example:'35° 的余角为 55°，补角为 145°。画图时应标出顶点和两条边。'}]},
 '1312001101241':{label:'2024 年修订版 · 正式单元目录（另有预备单元）',source:'https://m.haoduoyun.cc/book/rjb/yingyu/xa7s.shtml',chapters:[
 {title:'Unit 1 You and Me',topics:['人物介绍'],note:'尝试介绍姓名、来自哪里和个人爱好，并用问题了解同伴。',example:'原创练习：I am Lin. I like reading. What do you like?'},
 {title:"Unit 2 We're Family!",topics:['家庭成员'],note:'用关系词说明家庭成员之间的关系，描述时注意单复数。',example:'原创练习：This is my sister. These are my grandparents.'},
 {title:'Unit 3 My School',topics:['校园描述'],note:'把地点与方位联系起来，尝试向新同学介绍校园。',example:'原创练习：The library is next to the classroom building.'},
 {title:'Unit 4 My Favourite Subject',topics:['学科与喜好'],note:'不仅表达喜欢什么，也尝试解释原因。',example:'原创练习：I like science because I enjoy asking questions.'},
 {title:'Unit 5 Fun Clubs',topics:['社团与能力'],note:'把自己的兴趣、能力与社团选择联系起来。',example:'原创练习：I can draw. I want to join the art club.'},
 {title:'Unit 6 A Day in the Life',topics:['日常活动'],note:'按时间顺序描述一天，对比自己与同伴的安排。',example:'原创练习：I read for twenty minutes after dinner.'},
 {title:'Unit 7 Happy Birthday!',topics:['生日与日期'],note:'练习询问日期、表达祝福和制定庆祝计划。',example:'原创练习：When is your birthday? Let us make a card.'}]}
};
export const poem={title:'观沧海',author:'曹操',source:'https://zh.wikisource.org/zh-hans/觀沧海',text:'东临碣石，以观沧海。\n水何澹澹，山岛竦峙。\n树木丛生，百草丰茂。\n秋风萧瑟，洪波涌起。\n日月之行，若出其中；\n星汉灿烂，若出其里。\n幸甚至哉，歌以咏志。'};
