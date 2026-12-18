import {
  AttendanceStatus,
  BadgeId,
  FamilyLivingStatus,
  GroupId,
  MemorizationItem,
  Student,
  StudentSocialProfile,
} from '../types/ghiras';
import { STUDENT_PHOTO_MAP } from './studentPhotos';

interface RawRosterRow {
  name: string;
  grade: string;
  size: string;
  attended: number;
  totalSessions: number;
  lastStatus: 'present' | 'late' | 'absent';
}

const RAW_ROSTER_BY_GROUP: Record<GroupId, RawRosterRow[]> = {
  // صفحة 1: قبس 1 (14 طالب)
  qabas1: [
    { name: 'عبدالرحمن وائل الدهاسي', grade: 'ثالث ابتدائي', size: '36', attended: 7, totalSessions: 8, lastStatus: 'present' },
    { name: 'عبدالكريم بن عمر اللاحم', grade: 'ثالث ابتدائي', size: '36', attended: 8, totalSessions: 8, lastStatus: 'present' },
    { name: 'عثمان بن أنس العبدالجبار', grade: 'ثالث ابتدائي', size: '36', attended: 8, totalSessions: 8, lastStatus: 'present' },
    { name: 'عمر أنس الشدوخي', grade: 'ثالث ابتدائي', size: '38', attended: 8, totalSessions: 8, lastStatus: 'present' },
    { name: 'أحمد تركي الراجحي', grade: 'ثاني ابتدائي', size: '34', attended: 8, totalSessions: 8, lastStatus: 'present' },
    { name: 'إلياس مصعب الرثيع', grade: 'ثاني ابتدائي', size: '-', attended: 3, totalSessions: 8, lastStatus: 'present' },
    { name: 'ريان بن عبدالعزيز العبدالجبار', grade: 'ثاني ابتدائي', size: '34', attended: 8, totalSessions: 8, lastStatus: 'present' },
    { name: 'صهيب صالح الباهلي', grade: 'ثاني ابتدائي', size: '34', attended: 8, totalSessions: 8, lastStatus: 'present' },
    { name: 'عبدالرحمن عبدالله المشعل', grade: 'ثاني ابتدائي', size: '-', attended: 1, totalSessions: 8, lastStatus: 'absent' },
    { name: 'عبدالعزيز بن عبدالله المسند', grade: 'ثاني ابتدائي', size: '34', attended: 7, totalSessions: 8, lastStatus: 'present' },
    { name: 'عبدالله عبدالعزيز الصائغ', grade: 'ثاني ابتدائي', size: '34', attended: 7, totalSessions: 8, lastStatus: 'present' },
    { name: 'عبدالمجيد يزيد الفارس', grade: 'ثاني ابتدائي', size: '36', attended: 7, totalSessions: 8, lastStatus: 'present' },
    { name: 'محمد عبدالوهاب العثيم', grade: 'ثاني ابتدائي', size: '34', attended: 7, totalSessions: 8, lastStatus: 'present' },
    { name: 'عبدالعزيز عبدالملك الحمدان', grade: 'ثالث ابتدائي', size: '-', attended: 3, totalSessions: 8, lastStatus: 'present' },
  ],

  // صفحة 2: قبس 2 (16 طالب)
  qabas2: [
    { name: 'فيصل إبراهيم العميقان', grade: 'ثاني ابتدائي', size: '38', attended: 8, totalSessions: 8, lastStatus: 'present' },
    { name: 'خالد وليد العثمان', grade: 'ثالث ابتدائي', size: '34', attended: 8, totalSessions: 8, lastStatus: 'present' },
    { name: 'مساعد عبدالله الدغيثر', grade: 'ثاني ابتدائي', size: '-', attended: 7, totalSessions: 8, lastStatus: 'present' },
    { name: 'آسر مراد الدويغري', grade: 'ثالث ابتدائي', size: '34', attended: 7, totalSessions: 8, lastStatus: 'present' },
    { name: 'سعد عبدالعزيز الحقباني', grade: 'ثاني ابتدائي', size: '34', attended: 7, totalSessions: 8, lastStatus: 'present' },
    { name: 'عبدالرحمن أحمد اليوسف', grade: 'ثاني ابتدائي', size: '34', attended: 6, totalSessions: 8, lastStatus: 'late' },
    { name: 'عبدالعزيز يوسف المزيني', grade: 'ثاني ابتدائي', size: '32', attended: 4, totalSessions: 8, lastStatus: 'absent' },
    { name: 'خالد عبدالله الشبيلي', grade: 'ثاني ابتدائي', size: '34', attended: 7, totalSessions: 8, lastStatus: 'present' },
    { name: 'إبراهيم عبدالعزيز العلي', grade: 'ثالث ابتدائي', size: '34', attended: 7, totalSessions: 8, lastStatus: 'present' },
    { name: 'فهد حمد السويلم', grade: 'ثاني ابتدائي', size: '34', attended: 6, totalSessions: 8, lastStatus: 'present' },
    { name: 'عمر عبدالعزيز ناصر الفهد', grade: 'ثالث ابتدائي', size: '36', attended: 7, totalSessions: 8, lastStatus: 'present' },
    { name: 'عبدالله بن علي البكري', grade: 'ثاني ابتدائي', size: '34', attended: 7, totalSessions: 8, lastStatus: 'present' },
    { name: 'محمد فهد محمد سعد المجيرش', grade: 'ثاني ابتدائي', size: '-', attended: 5, totalSessions: 8, lastStatus: 'present' },
    { name: 'منصور بن عبدالله آل سعود', grade: 'ثالث ابتدائي', size: '-', attended: 0, totalSessions: 8, lastStatus: 'absent' },
    { name: 'مشعل عبدالله إبراهيم البابطين', grade: 'ثالث ابتدائي', size: '34', attended: 8, totalSessions: 8, lastStatus: 'present' },
    { name: 'حمزة محمد بافقيه', grade: 'ثاني ابتدائي', size: '-', attended: 6, totalSessions: 8, lastStatus: 'present' },
  ],

  // صفحة 3: مجد 1 (18 طالب)
  majd1: [
    { name: 'تميم عبدالعزيز العصيمي', grade: 'خامس ابتدائي', size: '36', attended: 1, totalSessions: 9, lastStatus: 'absent' },
    { name: 'ثامر طارق السحيباني', grade: 'خامس ابتدائي', size: '36', attended: 5, totalSessions: 9, lastStatus: 'present' },
    { name: 'راشد عبداللطيف المقيط', grade: 'خامس ابتدائي', size: '38', attended: 5, totalSessions: 9, lastStatus: 'present' },
    { name: 'سلطان بن محمد الصالح', grade: 'خامس ابتدائي', size: '36', attended: 9, totalSessions: 9, lastStatus: 'present' },
    { name: 'سلمان يزيد اليحيى', grade: 'خامس ابتدائي', size: 'M', attended: 7, totalSessions: 9, lastStatus: 'present' },
    { name: 'عبدالرحمن بن عبدالله الشايع', grade: 'خامس ابتدائي', size: '34', attended: 9, totalSessions: 9, lastStatus: 'present' },
    { name: 'عبدالعزيز يزيد الفارس', grade: 'خامس ابتدائي', size: '36', attended: 6, totalSessions: 9, lastStatus: 'absent' },
    { name: 'عزام حسن العطاس', grade: 'خامس ابتدائي', size: '36', attended: 9, totalSessions: 9, lastStatus: 'present' },
    { name: 'محمد عبدالله الفارس', grade: 'خامس ابتدائي', size: '36', attended: 8, totalSessions: 9, lastStatus: 'late' },
    { name: 'محمد وحيد بن بكران', grade: 'خامس ابتدائي', size: '36', attended: 8, totalSessions: 9, lastStatus: 'present' },
    { name: 'إبراهيم تركي الراجحي', grade: 'رابع ابتدائي', size: '36', attended: 8, totalSessions: 9, lastStatus: 'present' },
    { name: 'تميم حسام الدين السوادي', grade: 'رابع ابتدائي', size: '-', attended: 7, totalSessions: 9, lastStatus: 'present' },
    { name: 'جواد عبدالعزيز الفايز', grade: 'رابع ابتدائي', size: '36', attended: 8, totalSessions: 9, lastStatus: 'present' },
    { name: 'خالد حمد الحماد', grade: 'رابع ابتدائي', size: '38', attended: 7, totalSessions: 9, lastStatus: 'present' },
    { name: 'سليمان بن عبدالله العمرو', grade: 'رابع ابتدائي', size: '34', attended: 8, totalSessions: 9, lastStatus: 'late' },
    { name: 'عبدالعزيز عزمي المزروع', grade: 'رابع ابتدائي', size: 'M', attended: 4, totalSessions: 9, lastStatus: 'absent' },
    { name: 'هشام عبدالإله الصالح', grade: 'رابع ابتدائي', size: '36', attended: 7, totalSessions: 9, lastStatus: 'present' },
    { name: 'فيصل فهد الدهش', grade: 'رابع ابتدائي', size: '36', attended: 6, totalSessions: 9, lastStatus: 'present' },
  ],

  // صفحة 4: مجد 2 (20 طالب)
  majd2: [
    { name: 'عبدالعزيز بندر العريفي', grade: 'رابع ابتدائي', size: '36', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'فيصل عبدالله آل إسماعيل', grade: 'رابع ابتدائي', size: 'L', attended: 10, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالله زكريا الزامل', grade: 'رابع ابتدائي', size: '-', attended: 1, totalSessions: 10, lastStatus: 'absent' },
    { name: 'عبدالله عبدالرحمن الفريح', grade: 'رابع ابتدائي', size: '38', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'يوسف عبدالله الشبيلي', grade: 'خامس ابتدائي', size: '36', attended: 7, totalSessions: 10, lastStatus: 'present' },
    { name: 'محمد صالح الخليفة', grade: 'خامس ابتدائي', size: '36', attended: 4, totalSessions: 10, lastStatus: 'absent' },
    { name: 'سعود حمد السويلم', grade: 'رابع ابتدائي', size: '38', attended: 7, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالله ناصر الخليوي', grade: 'خامس ابتدائي', size: '36', attended: 8, totalSessions: 10, lastStatus: 'present' },
    { name: 'عمر عبدالله الزميع', grade: 'خامس ابتدائي', size: 'S', attended: 5, totalSessions: 10, lastStatus: 'present' },
    { name: 'أسامة سامي صالح الصالح', grade: 'خامس ابتدائي', size: '-', attended: 3, totalSessions: 10, lastStatus: 'absent' },
    { name: 'عبدالعزيز بندر سعد الجميعة', grade: 'خامس ابتدائي', size: '38', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالمحسن عبدالله الزكري', grade: 'خامس ابتدائي', size: '-', attended: 6, totalSessions: 10, lastStatus: 'present' },
    { name: 'سعود سميح إبراهيم السيف', grade: 'خامس ابتدائي', size: 'S', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالعزيز خالد حمد الناجم', grade: 'خامس ابتدائي', size: '38', attended: 3, totalSessions: 10, lastStatus: 'absent' },
    { name: 'عمر عبدالله محمد الجهيمي', grade: 'رابع ابتدائي', size: '36', attended: 10, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالله سليمان عبدالله المديهش', grade: 'رابع ابتدائي', size: 'S', attended: 5, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالله صالح عبدالله بن خليفة', grade: 'رابع ابتدائي', size: 'S', attended: 8, totalSessions: 10, lastStatus: 'present' },
    { name: 'صالح فهد صالح العجلان', grade: 'رابع ابتدائي', size: '36', attended: 8, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالله محمد الموسى', grade: 'خامس ابتدائي', size: '38', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالعزيز فهد المعمر', grade: 'خامس ابتدائي', size: '-', attended: 8, totalSessions: 10, lastStatus: 'present' },
  ],

  // صفحة 5: باسل 1 (19 طالب)
  basel1: [
    { name: 'أحمد بن عبدالمجيد السليمان', grade: 'أولى متوسط', size: 'L', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'سلطان نواف السيار', grade: 'أولى متوسط', size: 'M', attended: 7, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالله عبدالكريم الزكري', grade: 'أولى متوسط', size: 'S', attended: 6, totalSessions: 10, lastStatus: 'late' },
    { name: 'عبدالله عمر اللاحم', grade: 'أولى متوسط', size: 'L', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'عمر خالد السبيعي', grade: 'أولى متوسط', size: 'S', attended: 8, totalSessions: 10, lastStatus: 'present' },
    { name: 'عمر عبدالعزيز النايل', grade: 'أولى متوسط', size: 'L', attended: 10, totalSessions: 10, lastStatus: 'late' },
    { name: 'فيصل صالح الدبيخي', grade: 'أولى متوسط', size: '38', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'يوسف أحمد الزيد', grade: 'أولى متوسط', size: '38', attended: 10, totalSessions: 10, lastStatus: 'present' },
    { name: 'سعود حمد المضيان', grade: 'سادس ابتدائي', size: 'S', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالله علي الشهري', grade: 'سادس ابتدائي', size: 'S', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'عمر محمد العمر', grade: 'سادس ابتدائي', size: 'S', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'فهاد عبدالله الرشود', grade: 'سادس ابتدائي', size: 'L', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'فهد صالح الباهلي', grade: 'سادس ابتدائي', size: 'S', attended: 10, totalSessions: 10, lastStatus: 'present' },
    { name: 'محمد عبدالعزيز الشقري', grade: 'سادس ابتدائي', size: 'S', attended: 10, totalSessions: 10, lastStatus: 'present' },
    { name: 'منصور عبدالعزيز العصيمي', grade: 'سادس ابتدائي', size: 'S', attended: 0, totalSessions: 10, lastStatus: 'absent' },
    { name: 'يوسف عبدالله السبتي', grade: 'سادس ابتدائي', size: 'M', attended: 8, totalSessions: 10, lastStatus: 'present' },
    { name: 'عمر عبدالعزيز العلوان', grade: 'أولى متوسط', size: 'S', attended: 8, totalSessions: 10, lastStatus: 'present' },
    { name: 'نواف السويلم', grade: 'سادس ابتدائي', size: 'S', attended: 7, totalSessions: 10, lastStatus: 'late' },
    { name: 'خالد الثويني', grade: 'سادس ابتدائي', size: '-', attended: 4, totalSessions: 10, lastStatus: 'absent' },
  ],

  // صفحة 6: باسل 2 (20 طالب)
  basel2: [
    { name: 'عبدالله مازن باعظيم', grade: 'أولى متوسط', size: 'M', attended: 7, totalSessions: 10, lastStatus: 'present' },
    { name: 'فيصل بندر العريفي', grade: 'أولى متوسط', size: 'S', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالله إبراهيم العميقان', grade: 'سادس ابتدائي', size: 'M', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'فهد صالح المرزوق', grade: 'سادس ابتدائي', size: 'S', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالرحمن عبدالله الوهيبي', grade: 'أولى متوسط', size: 'S', attended: 6, totalSessions: 10, lastStatus: 'present' },
    { name: 'خالد عبدالله الوهيبي', grade: 'سادس ابتدائي', size: '38', attended: 6, totalSessions: 10, lastStatus: 'present' },
    { name: 'محمد مشاري الفاضل', grade: 'سادس ابتدائي', size: '38', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'إبراهيم محمد التويجري', grade: 'سادس ابتدائي', size: '38', attended: 8, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالعزيز عبدالله الناصر', grade: 'أولى متوسط', size: 'L', attended: 8, totalSessions: 10, lastStatus: 'present' },
    { name: 'حمد عبدالملك الفارس', grade: 'أولى متوسط', size: '38', attended: 10, totalSessions: 10, lastStatus: 'present' },
    { name: 'إبراهيم عبدالله الزميع', grade: 'أولى متوسط', size: 'S', attended: 6, totalSessions: 10, lastStatus: 'present' },
    { name: 'سلمان ثامر مشعي الثامر', grade: 'سادس ابتدائي', size: '-', attended: 4, totalSessions: 10, lastStatus: 'absent' },
    { name: 'عبدالله بن أنس بن عبدالله السنان', grade: 'سادس ابتدائي', size: '38', attended: 10, totalSessions: 10, lastStatus: 'present' },
    { name: 'محمد علي محمد الهذلي', grade: 'أولى متوسط', size: 'M', attended: 10, totalSessions: 10, lastStatus: 'present' },
    { name: 'عمار ياسر حمد العاصم', grade: 'سادس ابتدائي', size: 'S', attended: 9, totalSessions: 10, lastStatus: 'late' },
    { name: 'سعود يزيد العبدالعزيز', grade: 'سادس ابتدائي', size: 'S', attended: 6, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالله بن عبدالعزيز الشثري', grade: 'سادس ابتدائي', size: '36', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'سلطان محمد السباح', grade: 'أولى متوسط', size: 'M', attended: 8, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالعزيز نايف الصقر', grade: 'سادس ابتدائي', size: '38', attended: 5, totalSessions: 10, lastStatus: 'absent' },
    { name: 'ريان نصار النصار', grade: 'سادس ابتدائي', size: '-', attended: 10, totalSessions: 10, lastStatus: 'present' },
  ],

  // صفحة 7: سمو (23 طالب)
  sumuw: [
    { name: 'تركي خالد شايع السبيعي', grade: 'ثالث متوسط', size: 'XXL', attended: 10, totalSessions: 10, lastStatus: 'present' },
    { name: 'زياد سعود الفراج', grade: 'ثالث متوسط', size: 'L', attended: 10, totalSessions: 10, lastStatus: 'present' },
    { name: 'سلطان سعود الفراج', grade: 'ثالث متوسط', size: 'M', attended: 10, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالله أحمد الموسى', grade: 'ثالث متوسط', size: 'M', attended: 8, totalSessions: 10, lastStatus: 'present' },
    { name: 'علي حسن العطاس', grade: 'ثالث متوسط', size: 'S', attended: 3, totalSessions: 10, lastStatus: 'absent' },
    { name: 'محمد بن ناصر القحطاني', grade: 'ثالث متوسط', size: 'XL', attended: 10, totalSessions: 10, lastStatus: 'present' },
    { name: 'إبراهيم عبدالإله المشعل', grade: 'ثاني متوسط', size: 'XL', attended: 4, totalSessions: 10, lastStatus: 'present' },
    { name: 'خالد أنس الشدوخي', grade: 'ثاني متوسط', size: 'L', attended: 10, totalSessions: 10, lastStatus: 'present' },
    { name: 'سليمان بن وليد الزنيدي', grade: 'ثاني متوسط', size: 'XL', attended: 7, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالعزيز وحيد بن بكران', grade: 'ثاني متوسط', size: 'M', attended: 10, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالله بن فهد آل طالب', grade: 'ثاني متوسط', size: 'M', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالوهاب ناصر الوهيبي', grade: 'ثاني متوسط', size: 'L', attended: 4, totalSessions: 10, lastStatus: 'absent' },
    { name: 'محمد ناصر القصبي', grade: 'ثاني متوسط', size: 'S', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'خالد سعود الرشود', grade: 'ثالث متوسط', size: 'M', attended: 8, totalSessions: 10, lastStatus: 'present' },
    { name: 'إبراهيم أسامة العنقري', grade: 'ثالث متوسط', size: 'XL', attended: 1, totalSessions: 10, lastStatus: 'absent' },
    { name: 'خالد حمد السماري', grade: 'ثاني متوسط', size: '36', attended: 9, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالله بدر الثميري', grade: 'ثالث متوسط', size: 'S', attended: 7, totalSessions: 10, lastStatus: 'present' },
    { name: 'إبراهيم عمرو جمال', grade: 'ثالث متوسط', size: 'S', attended: 7, totalSessions: 10, lastStatus: 'present' },
    { name: 'مشعل علي محمد الهذلي', grade: 'ثالث متوسط', size: 'S', attended: 10, totalSessions: 10, lastStatus: 'present' },
    { name: 'تميم خالد الغفيلي', grade: 'ثالث متوسط', size: '-', attended: 7, totalSessions: 10, lastStatus: 'present' },
    { name: 'عبدالله السليم', grade: 'ثاني متوسط', size: '-', attended: 5, totalSessions: 10, lastStatus: 'absent' },
    { name: 'عبدالله حسن القحطاني', grade: 'ثالث متوسط', size: 'L', attended: 3, totalSessions: 10, lastStatus: 'present' },
    { name: 'خالد فيصل الثويني', grade: 'ثاني متوسط', size: 'M', attended: 2, totalSessions: 10, lastStatus: 'absent' },
  ],

  // صفحة 8: تميز (17 طالب)
  tamayuz: [
    { name: 'عبدالرحمن عبدالله السبتي', grade: 'ثالث ثانوي', size: '-', attended: 7, totalSessions: 9, lastStatus: 'present' },
    { name: 'عبدالعزيز محمد بافقيه', grade: 'ثالث ثانوي', size: '-', attended: 9, totalSessions: 9, lastStatus: 'present' },
    { name: 'عبدالله بن عبدالحميد الزامل', grade: 'ثالث ثانوي', size: '-', attended: 3, totalSessions: 9, lastStatus: 'absent' },
    { name: 'عبدالله بن محمد آل فريان', grade: 'ثالث ثانوي', size: '-', attended: 8, totalSessions: 9, lastStatus: 'present' },
    { name: 'عاصم أنس الشدوخي', grade: 'ثاني ثانوي', size: '-', attended: 9, totalSessions: 9, lastStatus: 'present' },
    { name: 'عبدالرحمن ناصر الوهيبي', grade: 'ثاني ثانوي', size: '-', attended: 1, totalSessions: 9, lastStatus: 'absent' },
    { name: 'عبدالله حمد الحماد', grade: 'ثاني ثانوي', size: '-', attended: 4, totalSessions: 9, lastStatus: 'absent' },
    { name: 'الوليد عبدالعزيز الفايز', grade: 'أول ثانوي', size: '-', attended: 7, totalSessions: 9, lastStatus: 'present' },
    { name: 'خالد عبدالرحمن الرويشد', grade: 'أول ثانوي', size: '-', attended: 8, totalSessions: 9, lastStatus: 'late' },
    { name: 'ريان عبدالرحمن آل إبراهيم', grade: 'أول ثانوي', size: '-', attended: 5, totalSessions: 9, lastStatus: 'present' },
    { name: 'عبدالملك محمد بافقيه', grade: 'أول ثانوي', size: '-', attended: 9, totalSessions: 9, lastStatus: 'present' },
    { name: 'عادل محمد السليم', grade: 'ثاني ثانوي', size: '-', attended: 3, totalSessions: 9, lastStatus: 'absent' },
    { name: 'ناصر بن فهد المعمر', grade: 'أول ثانوي', size: '-', attended: 9, totalSessions: 9, lastStatus: 'present' },
    { name: 'معاذ أحمد عبدالله الشدي', grade: 'ثاني ثانوي', size: '-', attended: 7, totalSessions: 9, lastStatus: 'present' },
    { name: 'سعد خالد العثمان', grade: 'ثالث ثانوي', size: '-', attended: 2, totalSessions: 9, lastStatus: 'absent' },
    { name: 'عبدالملك يوسف الحافظ', grade: 'أول جامعة', size: '-', attended: 2, totalSessions: 9, lastStatus: 'late' },
    { name: 'عبدالله بدر الجدوع', grade: 'ثالث ثانوي', size: '-', attended: 1, totalSessions: 9, lastStatus: 'absent' },
  ],
};

function deriveParentName(studentName: string): string {
  const cleaned = studentName.replace(/\s+بن\s+/g, ' ').trim();
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 3) {
    return `${parts[1]} ${parts[parts.length - 1]}`;
  }
  if (parts.length === 2) {
    return `أبو ${parts[0]} ${parts[1]}`;
  }
  return `ولي أمر ${studentName}`;
}

// Weekly tasks default to empty until added explicitly by the group supervisor.

function createMemorization(isYouth: boolean, seed: number): MemorizationItem[] {
  if (!isYouth) {
    return [
      {
        id: `m-${seed}-1`,
        title: 'سورة الأعلى',
        type: 'سورة',
        reference: 'الآيات ١ – ١٩',
        progress: seed % 2 === 0 ? 100 : 75,
      },
      {
        id: `m-${seed}-2`,
        title: 'حديث: عليك بالصدق فإن الصدق يهدي إلى البر',
        type: 'حديث',
        reference: 'متفق عليه',
        progress: 100,
      },
      {
        id: `m-${seed}-3`,
        title: 'حديث: المسلم من سلم المسلمون من لسانه ويده',
        type: 'حديث',
        reference: 'رواه البخاري',
        progress: seed % 3 === 0 ? 75 : 50,
      },
      {
        id: `m-${seed}-4`,
        title: 'سورة البلد',
        type: 'سورة',
        reference: 'الآيات ١ – ٢٠',
        progress: 25,
      },
    ];
  }
  return [
    {
      id: `m-${seed}-1`,
      title: 'سورة الملك (المقطع الأول)',
      type: 'سورة',
      reference: 'الآيات ١ – ١٥',
      progress: 100,
    },
    {
      id: `m-${seed}-2`,
      title: 'حديث: احفظ الله يحفظك',
      type: 'حديث',
      reference: 'الأربعون النووية – الحديث ١٩',
      progress: 75,
    },
    {
      id: `m-${seed}-3`,
      title: 'حديث: كلكم راع وكلكم مسؤول عن رعيته',
      type: 'حديث',
      reference: 'متفق عليه',
      progress: 100,
    },
    {
      id: `m-${seed}-4`,
      title: 'سورة الحجرات (آداب الأخوة)',
      type: 'سورة',
      reference: 'الآيات ١٠ – ١٣',
      progress: 50,
    },
  ];
}

function deriveBadges(attended: number, total: number, isYouth: boolean, seed: number): BadgeId[] {
  const ratio = total > 0 ? attended / total : 0;
  const list: BadgeId[] = ['honesty'];
  if (ratio >= 0.6) list.push('cooperation');
  if (ratio >= 0.75) list.push('trust');
  if (ratio >= 0.85) list.push('memorization');
  if (ratio >= 0.9 && seed % 2 === 0) list.push('initiative');
  if (isYouth && ratio >= 0.9) list.push('leadership');
  return list;
}

const HONOR_TITLES = [
  'نجم قيمة الصدق والمبادرة',
  'فارس الحفظ والأمانة',
  'قدوة التعاون والأخوة',
  'بطل الالتزام والحضور المتميز',
  'سفير تكوين القيم والريادة',
];

const BIRTH_ORDERS = ['الأكبر', 'الثاني', 'الأوسط', 'الأصغر', 'الوحيد'];

function deriveRecentAttendance(row: RawRosterRow, seed: number): AttendanceStatus[] {
  const missed = Math.max(0, row.totalSessions - row.attended);

  // If the student was absent in the last recorded session and has 2+ absences,
  // reflect a realistic consecutive absence streak so Supervisor & Admin alerts trigger naturally.
  if (row.lastStatus === 'absent' && missed >= 2) {
    return missed >= 4 ? ['absent', 'absent', 'absent'] : ['present', 'absent', 'absent'];
  }

  // If the student was late in the last recorded session, give realistic prior late record
  // so Admin repeated-late alert works naturally for students with repeated tardiness.
  if (row.lastStatus === 'late') {
    return seed % 2 === 0 ? ['present', 'late', 'present'] : ['late', 'present', 'late'];
  }

  // Some generally present students also had 2 prior lates or 1 prior absence
  if (seed % 19 === 0) {
    return ['late', 'present', 'late'];
  }
  if (missed >= 3) {
    return ['absent', 'present', 'absent'];
  }
  if (missed >= 1 && seed % 3 === 0) {
    return ['present', 'present', 'absent'];
  }
  return ['present', 'present', 'present'];
}

const RESERVED_PINS = new Set([
  '9999',
  '7777',
  '6666',
  '8888',
  '1111',
  '1122',
  '1234',
  '2222',
  '3311',
  '3322',
  '4444',
  '5555',
]);

export function generateNonSequentialPin(seed: number, usedPins: Set<string>): string {
  let step = seed;
  while (true) {
    // Multiplicative scatter across 1041..9929 with coprime multiplier so PINs are non-sequential and unguessable
    const num = ((step * 2749 + 3821) % 8887) + 1041;
    const candidate = String(num);
    if (!RESERVED_PINS.has(candidate) && !usedPins.has(candidate)) {
      usedPins.add(candidate);
      return candidate;
    }
    step += 13;
  }
}

function deriveSocialProfile(seed: number): StudentSocialProfile {
  let livingStatus: FamilyLivingStatus = 'يعيش مع الوالدين';
  if (seed % 23 === 0) {
    livingStatus = 'يتيم الأب';
  } else if (seed % 17 === 0) {
    livingStatus = 'والدان منفصلان';
  } else if (seed % 41 === 0) {
    livingStatus = 'يتيم الأم';
  } else if (seed % 53 === 0) {
    livingStatus = 'يعيش مع أحد الأقارب';
  }

  const siblingsCount = 2 + (seed % 5);
  const birthOrder = BIRTH_ORDERS[seed % BIRTH_ORDERS.length];

  const healthOrBehavioralNote =
    livingStatus === 'يتيم الأب'
      ? 'طالب خلوق وهادئ؛ يقدّر التشجيع الأبوي الدافئ والاهتمام الشخصي.'
      : livingStatus === 'والدان منفصلان'
      ? 'متفاعل مع المجموعة؛ يُفضَّل التواصل الهادئ والمنسّق مع ولي الأمر.'
      : seed % 11 === 0
      ? 'خجول نسبياً في البداية ويندمج سريعاً مع الأنشطة الجماعية.'
      : seed % 9 === 0
      ? 'نشيط وحركي ويتمتع بروح قيادية واضحة بين زملائه.'
      : 'لا توجد ملاحظات صحية أو سلوكية؛ مندمج بشكل إيجابي مع زملائه.';

  const supervisorGuidance =
    livingStatus === 'يتيم الأب'
      ? 'مراعاة الجوانب العاطفية وتعزيز ثقته بنفسه وإسناد أدوار قيادية محببة له دون لفت الأنظار.'
      : livingStatus === 'والدان منفصلان'
      ? 'توفير بيئة أخوية مستقرة ومطمئنة ومتابعة انتظام حضوره بلطف مع ولي الأمر.'
      : livingStatus === 'يتيم الأم'
      ? 'الاحتواء التربوي اللطيف وتعزيز صداقاته الإيجابية داخل المجموعة.'
      : livingStatus === 'يعيش مع أحد الأقارب'
      ? 'التنسيق المباشر مع ولي أمره الحالي ومتابعة احتياجاته التربوية بمرونة.'
      : 'متابعة تربوية اعتيادية مع تعزيز المبادرة وروح الفريق.';

  return {
    livingStatus,
    siblingsCount,
    birthOrder,
    healthOrBehavioralNote,
    supervisorGuidance,
  };
}

export function buildAll147Students(): Student[] {
  const result: Student[] = [];
  const usedPins = new Set<string>();
  let globalIdx = 1;

  (Object.keys(RAW_ROSTER_BY_GROUP) as GroupId[]).forEach((groupId) => {
    const isYouth = groupId === 'sumuw' || groupId === 'tamayuz';
    const rows = RAW_ROSTER_BY_GROUP[groupId];

    rows.forEach((row, idxInGroup) => {
      const ratio = row.totalSessions > 0 ? row.attended / row.totalSessions : 0;
      const baseRate = Math.round(ratio * 100);
      const basePoints = 110 + row.attended * 32 + ((globalIdx * 7) % 35);
      const phoneSuffix = String(1000 + ((globalIdx * 137) % 8999));
      const phoneMid = String(210 + ((globalIdx * 29) % 700));
      const pinCode = generateNonSequentialPin(globalIdx, usedPins);
      const isPaid = globalIdx % 7 !== 0;

      result.push({
        id: `st-${globalIdx}`,
        name: row.name,
        groupId,
        pinCode,
        photoDataUrl: STUDENT_PHOTO_MAP[`st-${globalIdx}`],
        grade: row.grade,
        size: row.size,
        parentName: deriveParentName(row.name),
        parentPhone: `055 ${phoneMid} ${phoneSuffix}`,
        feeStatus: isPaid ? 'paid' : 'unpaid',
        feeAmount: 500,
        feePaidDate: isPaid ? '١٢ جمادى الآخرة ١٤٤٨' : undefined,
        points: basePoints,
        recordedSessionsAttended: row.attended,
        recordedSessionsTotal: row.totalSessions,
        baseAttendanceRate: baseRate,
        recentAttendance: deriveRecentAttendance(row, globalIdx),
        todayAttendance: undefined,
        socialProfile: deriveSocialProfile(globalIdx),
        badges: deriveBadges(row.attended, row.totalSessions, isYouth, globalIdx),
        weeklyTasks: [],
        memorization: createMemorization(isYouth, globalIdx),
        homeActivityDone: idxInGroup % 3 === 0,
        honored: ratio >= 0.95 && idxInGroup < 4,
        honorTitle: HONOR_TITLES[(globalIdx + idxInGroup) % HONOR_TITLES.length],
      });

      globalIdx += 1;
    });
  });

  return result;
}
