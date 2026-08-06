import type { GreetingStyle, Student } from '../types/index.js';

const T1: Record<GreetingStyle, (n: string, t?: string) => string> = {
  warm: (n, t) => `亲爱的${n}，生日快乐！🎂\n\n愿你的每一天都充满阳光和欢笑。${t ? `希望你继续热爱${t}，在快乐中成长！` : '你是我们班级的小太阳，温暖着每一个人。'}\n\n祝你新的一岁，健康快乐，梦想成真！🌟`,
  funny: (n, t) => `🎉 ${n}同学生日快乐！\n\n听说你又长大了一岁？恭喜你成功升级到最新版本！${t ? `希望你${t}的技术越来越厉害！` : '记得今天可以多吃一块蛋糕，这是生日特权！'}\n\n祝你越来越可爱，越来越厉害！😄`,
  encouraging: (n, t) => `亲爱的${n}，生日快乐！💪\n\n新的一岁，新的开始！${t ? `你在${t}方面的进步让我们感到骄傲！` : '你是一个努力又认真的好学生！'}继续加油，我们相信你会越来越棒！\n\n愿你的每一天都充满自信和勇气！🌈`,
  short: (n) => `${n}，生日快乐！🎂\n\n愿你开心每一天，快乐每一刻！🌟`,
  classroom: (n, t) => `🎉 让我们一起祝${n}生日快乐！\n\n${t ? `${n}同学在${t}方面表现特别出色，是我们学习的榜样！` : `${n}同学是我们班级的重要一员！`}\n\n全班同学祝你生日快乐，天天开心！🌟`,
  'acrostic-zh': (n) => {
    const c = n.replace(/[^\u4e00-\u9fff]/g, '').split('');
    if (c.length === 0) return `祝${n}生日快乐！🎂\n\n愿你每一天都充满快乐！`;
    const a = c[0] + '光灿烂照童心';
    const b = (c.length > 1 ? c[1] : '欢') + '歌笑语庆生辰';
    const d = (c.length > 2 ? c[2] : '快') + '乐成长每一天';
    const e = (c.length > 3 ? c[3] : '乐') + '在其中永天真';
    return a + '\n' + b + '\n' + d + '\n' + e + '\n\n——祝' + n + '生日快乐！🎂';
  },
  'acrostic-en': (n) => {
    const l = n.toUpperCase().replace(/[^A-Z]/g, '').split('');
    if (l.length === 0) return `Happy Birthday ${n}! 🎂\n\nWishing you a wonderful day!`;
    const w: Record<string, string> = { A:'Always be happy', B:'Bring joy to all', C:'Celebrate this day', D:'Dream big and high', E:'Every day shines', F:'Friends surround you', G:'Grow and learn', H:'Happy birthday!', I:'Imagine the fun', J:'Joy fills your day', K:'Keep smiling bright', L:'Love and laughter', M:'Make today great!', N:'Never stop trying', O:'Open your heart', P:'Play and have fun', Q:'Quiet moments count', R:'Radiate happiness', S:'Shine like a star', T:'Today is your day!', U:'Unique and special', V:'Victory is yours', W:'Wonderful you!', X:'X-tra special day', Y:'You are amazing!', Z:'Zoom into fun!' };
    return l.map(x => x + ' — ' + (w[x] || 'Happy ' + n + '!')).join('\n') + '\n\nHappy Birthday, ' + n + '! 🎂';
  },
  bilingual: (n, t) => `🎂 Happy Birthday, ${n}! 🎂\n\n${t ? `Keep loving ${t} and never stop exploring!` : 'May your day be filled with joy and laughter!'}\n\n生日快乐！愿你的每一天都充满欢笑和惊喜！🌟`,
};

const T2: Record<GreetingStyle, (n: string, t?: string) => string> = {
  warm: (n, t) => `亲爱的${n}，生日快乐！🎈\n\n${t ? `看到你在${t}方面的成长，老师真为你高兴！` : '你是我们班最棒的学生之一！'}愿新的一岁带给你更多的快乐和进步！\n\n永远爱你的老师 ❤️`,
  funny: (n, t) => `🎂 ${n}同学，生日快乐！\n\n恭喜你成功运行了新版本！${t ? `你的${t}技能点又增加了！` : '新版本带来了更多快乐！'}记得许个愿，说不定明天就不用写作业了（开玩笑的😜）！`,
  encouraging: (n, t) => `${n}，生日快乐！🌟\n\n${t ? `你在${t}方面的努力和进步，大家都看在眼里！` : '你每一天都在变得更好！'}新的一岁，继续勇敢追梦，我们永远支持你！\n\n加油，你是最棒的！💪`,
  short: (n) => `🎉 ${n}生日快乐！\n\n愿你的世界永远充满阳光和微笑！🌈`,
  classroom: (n, t) => `📣 班级广播：今天是${n}的生日！\n\n${t ? n + '同学在' + t + '方面特别棒，大家要向他/她学习哦！' : '让我们一起为' + n + '送上最热烈的掌声和祝福！'}祝${n}生日快乐，天天向上！🎉`,
  'acrostic-zh': (n) => {
    const c = n.replace(/[^\u4e00-\u9fff]/g, '').split('');
    if (c.length === 0) return `🎂 祝${n}生日快乐！\n\n愿快乐永远陪伴你！`;
    const a = c[0] + '心一片送祝福';
    const b = (c.length > 1 ? c[1] : '生') + '日快乐笑开颜';
    const d = (c.length > 2 ? c[2] : '快') + '乐成长每一天';
    const e = (c.length > 3 ? c[3] : '乐') + '在其中永相伴';
    return a + '\n' + b + '\n' + d + '\n' + e + '\n\n——祝' + n + '生日快乐！🎂';
  },
  'acrostic-en': (n) => {
    const l = n.toUpperCase().replace(/[^A-Z]/g, '').split('');
    if (l.length === 0) return `Happy Birthday ${n}! 🎂`;
    const w: Record<string, string> = { A:'A star is born', B:'Bright and beautiful', C:'Caring and kind', D:'Daring to dream', E:'Eager to learn', F:'Fun and friendly', G:'Grateful and good', H:'Happy and helpful', I:'Incredible you!', J:'Joyful and jolly', K:'Kind and keen', L:'Lovely and lively', M:'Marvelous and merry', N:'Nice and noble', O:'Outstanding always', P:'Polite and playful', Q:'Quick and quiet', R:'Radiant and real', S:'Sweet and smart', T:'Thoughtful and true', U:'Unique and upbeat', V:'Valiant and vibrant', W:'Wonderful and wise', X:'X-traordinary!', Y:'Youthful and young', Z:'Zestful and zippy!' };
    return l.map(x => x + ' — ' + (w[x] || 'Best ' + n + '!')).join('\n') + '\n\nHappy Birthday, ' + n + '! 🎂';
  },
  bilingual: (n, t) => `🎈 Happy Birthday ${n}! 🎈\n\n${t ? `Your passion for ${t} inspires us all!` : 'You make our classroom a better place!'}\n\n生日快乐！新的一岁，新的精彩！🌟`,
};

export function generateGreeting(student: Student, style: GreetingStyle, traits?: string): string {
  const useSecond = Math.random() > 0.5;
  const t = useSecond ? T2[style] : T1[style];
  return t(student.displayName, traits || student.strengths || student.interests);
}
