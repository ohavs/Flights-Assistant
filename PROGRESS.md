# PROGRESS

## מצב נוכחי
- ענף ראשי: `master` (ברירת המחדל). כל merge ל־`master` נפרס אוטומטית ל־Hosting (`deploy.yml`).
- אתר חי: https://listify-84018.web.app
- גרסת ווב: 8.106.0 (`changelog.md`)
- תוכנית: `docs/PLAN.md`. יישור הקו בין הטאבים: `docs/PLAN-consistency.md` (עדיפות עליונה).
- **מיזוג:** PR ירוק ממוזג מיד, בלי לשאול ובלי לחכות לאישור על צילומי מסך (הוראת הבעלים 2026-11-27, חוזרת 2026-11-29; גם ב־CLAUDE.md). הכלל הישן "צילומים ו'מאשר' לפני מיזוג" בוטל לגמרי. צילומים אפשר לשלוח, אבל לא מחכים.
- **בתחילת השיחה הבאה:**
  - **8.106.0 (בקשת הבעלים 2026-12-03): צ'קליסט בלי קפיצות + סימון אישי.** הקפיצה: `settling` היה Set ו־`sunk` עשה XOR עם `completed`, אז לפני שה־snapshot חזר הפריט ירד, אחריו עלה, ובסוף ירד שוב; וגם `useFlip` מדד `getBoundingClientRect` (כולל transform של גלישה רצה). עכשיו `settling` הוא Map עם המקום בזמן הלחיצה, ו־`useFlip` מודד `offsetTop` וממשיך גלישה מהמקום הנראה. סימון אישי: `src/lib/checklistDone.js` (טהור, `tests/checklistDone.test.mjs`): `completed` = כל הפריט (מנצח, כי ווידג'ט/ייצוא/APK ישן קוראים רק אותו), `completedBy` = מי סיים כשלא כולם. לחיצה של משויך = החלק שלו; של מי שלא משויך = הכל לכולם; בסינון לפי חבר = החלק של החבר. `CheckCircle` קיבל `part`/`mine` (`aria-pressed="mixed"`), `.done-badge` על האווטאר. חוקים: `ticks()` מתיר `completedBy` בצ'קליסט. e2e: `tests/e2e/checklist.e2e.mjs` (נכשל על הקוד הישן עם מיקומים 330→1322→330→-166→826). PR #154 מוזג ובאוויר (2026-12-03): Deploy + בדיקת האתר החי + חוקים הצליחו. ⚠ לאמת אצל הבעלים במכשיר.
  - **8.105.0 (בקשת הבעלים 2026-12-01, אחרי 8.104.0): ביטול רק של הפעולה האחרונה.** ב־8.104.0 הביטול פתח את כל מה שנסגר עם האדם, כולל תשלום קודם אמיתי (ריטה: ₪476 שכבר שולמו נפתחו, ולא היה להם רישום). עכשיו: `SettleSheet` כותב תמיד העברת סגירה (`settled`, `closing`, `closes: [{expenseId,id}|{paymentId}]`). `undoOf(line)`: העברה פתוחה → מחיקה; סגירה עם `closes` → פתיחת `closes` + מחיקה; שורה סגורה אחרת → פתיחה שלה בלבד; העברה סגורה בלי `closes` → כלום. `lastSettle(pair)`: ההעברה (פתוחה או עם `closes`) החדשה ביותר → כפתור "ביטול ₪X" בשורה (aria `ביטול האחרון עם <שם>: …`), גם בשורה סגורה. `PairSheet`: "ביטול" לכל שורה (`.pair-line-undo`). `undoSettle`/`canUndo` ב־`ExpensesTab` עם Toast שמחזיר. מחיקת רישום סגירה פותחת את `closes`. PR #153 מוזג ובאוויר (2026-12-01): CI ירוק (smoke נפל פעם אחת על "חזור" במסך הכניסה, לא קשור לשינוי, ועבר בהרצה חוזרת), Deploy + בדיקת האתר החי הצליחו. ⚠ אצל הבעלים: ריטה פתוחה במלואה אחרי הביטול של 8.104.0; ההנחיה שנתתי: לרשום "קיבלתי" מריטה ₪476 (לשנות את הסכום בחלונית). ארבל: העברה פתוחה (הועברו ₪563) ניתנת לביטול מהשורה.
  - **8.104.0 (בקשת הבעלים 2026-12-01): ביטול "קיבלתי"/"העברתי" בשורה פתוחה ב"בינינו".** ה"ביטול" היה רק בשורה סגורה (`.expense-row.settle.done`). עכשיו בשורה פתוחה עם `p.closed` יש `.settle-back` ("כבר קיבלת ₪X" + "ביטול", aria `ביטול הסימון ששולם, <שם>`; שורה מתחת לכפתור `.settle-open`, לא בתוכו), ואותו "ביטול" ב־`.pair-group-head` של "כבר שולם" ב־`PairSheet`. `markPaid(items, false, who)` ב־`ExpensesTab` עובר דרך `reopenPlan` (טהור, `expenseSummary.js`): העברת סגירה (`closing: true`, נכתב מעכשיו ב־`SettleSheet`) נמחקת, השאר נפתח; Toast עם "ביטול" שמחזיר (כולל יצירה מחדש של המסמך עם אותו id). PR #152 מוזג ובאוויר (2026-12-01): CI ירוק, Deploy + בדיקת האתר החי הצליחו (Android על master רץ בזמן הכתיבה). העברות סגירה ישנות בלי `closing` נפתחות כהעברה פתוחה (אין דרך להבדיל אותן מהעברה חלקית). בדיקות: unit + שלב "dark-14b/14c" ב־`expenses.e2e.mjs`.
  - **8.103.0 (בקשת הבעלים 2026-11-29): פירוט לכל אדם ב"ההתחשבנות שלך".** לחיצה על השם (`.settle-open`) פותחת `PairSheet` (ב־`ExpenseSummary.jsx`) עם `withMe[].lines` מ־`expenseSummary.js`. e2e: "a tap on Dana" ב־`expenses.e2e.mjs`. 
  - **8.102.0 (בקשת הבעלים 2026-11-27): "שילם/ה" בחלונית ווידג'ט ההוצאות.** בורר (`ListPopupWindow`) של משתתפי הטיול מ־`spend.payers` (widgetData.js), רק עם 2+ משתתפים; נשמר כ־`paidBy`. e2e: שלבים 27b–27c ב־`widget-shots.sh`. PR #149 מוזג (2026-11-27), Deploy ירוק, Release 1.0.247 פורסם. הטיוטה הישנה "גרסה 1.0.239" (id 458332477) עדיין אפשר למחוק.
  - **8.101.2 (בקשת הבעלים 2026-11-25): שדה נמוך לא נשאר מאחורי "שמור" כשהמקלדת עולה.** `offsetFor` ב־`keepFocusVisible.js` התעלם מ־`.sheet-footer` שכבר מעל השדה (`f.top > r.top`), ולכן גלל את השדה רק אל מעל המקלדת, אל מאחורי השורה. עכשיו כל footer שבא אחרי השדה בסדר הדף (`compareDocumentPosition`) קובע את הגבול. e2e: שלב "dark-9b-keyboard-low-field" ב־`expenses.e2e.mjs`. נכנס ל־PR #148 יחד עם PROGRESS, והמיזוג שלו גם מוציא את ה־Release של 8.101.1 שנתקע. באותו PR: `android-smoke.sh`, שיתוף מקום: אם ה־WebView מחזיר ל־uiautomator עץ ריק (רק הכותרת; קרה 2 מ־5 ריצות ב־2026-11-25, בצילום הבוחר נפתח), משתפים שוב אחרי `force-stop` (`share_place`), וצילום `android-share-unseen.png`.
  - **8.101.1 (בקשת הבעלים 2026-11-25): המקלדת לא מכסה את "מקום אחר" בחלונית של ווידג'ט ההוצאות.** אפליקציה בלבד. `expense_sheet.xml`: האמצע (קטגוריות + מקומות + השדה) ב־`NestedScrollView` `body` עם `layout_weight`, `error` ו"שמירה" מחוצה לו. `ExpenseSheetActivity`: `topMargin` = שורת סטטוס + 24dp, גלילה לשדה כשה־body מתכווץ, לוג `keyboard: <px>`. בדיקה: שלבים 37–38 ב־`widget-shots.sh`. אושר ע"י הבעלים, PR #147 מוזג (2026-11-25). CI ואמולטור (כולל 37–38) ירוקים ב־PR. Deploy הווב הצליח. ריצת Android על master (45644746829): ניסיון 1 נפל ב־smoke על "sharing a place did not open the trip picker" (הצילום הראה שהבוחר נפתח, uiautomator לא ראה את טקסט ה־WebView; לא קשור לשינוי), ניסיון 2 עבר smoke אבל `gh release create` קיבל HTTP 500/502 מ־GitHub ונשארה טיוטה "גרסה 1.0.239" (id 458332477, אפשר למחוק). הרצה חוזרת החזירה 500, ולכן ה־Release יוצא מהמיזוג הבא ל־master.
  - **8.101.0 (בקשת הבעלים 2026-11-18): בלי כפתור "סמן שביקרנו" בפרטי המקום** (נראה כמו "שמירה", לחיצות בטעות). הסימון רק בעיגול שעל הכרטיס. e2e planning/roles/sheets עברו. אושר ע"י הבעלים, PR #146 מוזג ובאוויר (2026-11-18): Deploy (כולל בדיקת האתר החי), CI ו־Android ירוקים, Release ‏`v1.0.236` יצא.
  - 8.85.0–8.88.0 (PR #132) מוזגו ובאוויר (2026-11-05): Deploy + בדיקת האתר החי, חוקי Firestore (`aLeg`) נפרסו, CI ב־master ירוק.
  - 8.88.1: מונה "מעדכן מיקומים…" סופר מקומות (`pending` ב־`nextLocationJob`, `seen` בלולאה), לא עבודות. היה עולה עד פי 2 ממספר המקומות.
  - 8.88.1 (PR #133) ו־8.89.0 (PR #134) מוזגו ובאוויר (2026-11-05): Deploy (כולל בדיקת האתר החי ב־workflow) ו־Cloud Functions (`openMapsLink` חי) הצליחו.
  - 8.90.0 (PR #135) מוזג ובאוויר (2026-11-05): Deploy + בדיקת האתר החי הצליחו. מסלולים לפי מזהה המקום בגוגל (`coords.pid`, `wayOf` ב־`placeLocation.js` → `place_id:…` → `{ placeId }` ב־Routes). הסיבה (אומת ב־Actions מול Routes API עם המפתח): לפי lat/lng גוגל מצמיד לכביש הקרוב. ארמון בודה→ארמון שאנדור 23 דק' (lat/lng) מול 5 דק' (placeId). `pid` מגיע מ־Places בחיפוש (כתובת/שם/אייפון), ולנעץ מקישור דרך `placeIdNear` (חיפוש טקסט ב־150 מ' סביב הנעץ, שמור ב־localStorage `gmaps_pid_v1_`). מקום ממוקם בלי `pid` → עבודת `pid` (`findPlaceId`). המלון/נקודת מוצא: מועמד `place_id` ראשון; `originFingerprint` עם `r2`. ה־worker רץ 4 במקביל (`WORKER_JOBS`), ולא מודד זמן למקום שהמיקום שלו בעבודה (`locBusy`). ⚠ לבדוק אחרי הפריסה: יום 2 בבודפשט, ארמון→החלפת משמרות צריך להיות ~5 דק'.
  - 8.89.0: קישור קצר נפתח בשרת: `openMapsLink` (callable, `functions/mapsLink.js`, בדיקות `tests/mapsLink.test.mjs`). עוקב אחרי redirect בלי לטעון את הדף; מאייפון (`?g_st=ic`) מגיע `maps.google.com/?q=<שם, כתובת>&ftid=` בלי קואורדינטות → `query`, והאפליקציה מחפשת אותו ב־Places ושומרת `src: 'link'`. בלקוח: `callFunction` ב־`firebase.js` (טעינה עצלה), `openOnServer` ב־`distanceApi.js`. הפרוקסי הציבוריים רק כשהשרת לא עונה. ⚠ לא אומת מול קישור אמיתי (הרשת של הסשן חסומה ל־goo.gl): אחרי הפריסה לבדוק שמקום "פופ אנד רול" כבר לא משוער.
  - 8.91.0 (PR #136) מוזג ובאוויר (2026-11-06): Deploy + בדיקת האתר החי הצליחו. (בקשת הבעלים 2026-11-06): בבחירת מקומות ליום, שורת "זמנים מ־" (`metaFrom` ב־`PlacePicker`, `pickFrom` ב־`DayPlanner`): המלון + מקומות היום עם מיקום. ממקום: זמן אמיתי שמור (`distances[place_<id>]`) אם יש, אחרת הערכת הליכה מקו אוויר (`walkEstimate`: ×1.3, 5 קמ"ש, `estimateLabel` עם ~). החלטת הבעלים: הערכה במכשיר בלבד, בלי מדידה ברקע. בדיקה: שלב אחרון ב־`tests/e2e/locations.e2e.mjs`.
  - 8.94.0 (PR #139) ו־8.94.1 (PR #140) מוזגו ובאוויר (2026-11-10). ⚠ לאמת אצל הבעלים: טווח שעות בלוז, ופתיחה בקליטה חלשה (לא נבדק במכשיר אמיתי, רק בדפדפן עם בקשות תקועות).
  - **8.95.0 (בקשות הבעלים 2026-11-10): שעה חדשה מזיזה את מה שאחריה, ושעות יציאה להחלפה.** PR #141 מוזג ובאוויר (2026-11-10): Deploy + בדיקת האתר החי הצליחו. CI ו־Android על master ירוקים, Release ‏`v1.0.223` יצא. ⚠ לאמת אצל הבעלים במכשיר. לוגיקה טהורה ב־`dayPlan.js`: `timeShift` (לפי הסיום כשלשניהם יש, אחרת ההתחלה; ±12 שע'), `shiftLabel`, `shiftAfter(items, key, was, now, can)` (זז: פעילות עם שעה שמתחילה מהסיום הישן ואילך / אחרי ההתחלה הישנה; לא `shared`, לא `booking.time`, רק `can`; `stays` = מה שאחרי ולא זז), `shiftText`, `timeOptionsOf`, `startAt`. כתיבה: `updateActivities` ב־`dayActivities.js` (batch אחד; ל"הוספה" batches של 4 בגלל מגבלת 8 בחוקים). החלטות הבעלים: מתג בטופס (`.act-shift`, כבוי, עם תצוגה מקדימה), עד סוף היום; מה שבמקביל נשאר. שעות להחלפה: שדה רשות `timeOptions` (רשימת 'HH:MM' כולל השעה הנוכחית) על הפעילות; בטופס `.act-alts` ("שעה חלופית"), בכרטיס `.dp-alts` (radiogroup), `switchTime` ב־`DayPlanner` (חישוב בזיכרון + כתיבה אחת + toast). לא מוצג כשהזמנה קובעת את השעה. בדיקות: `dayPlan.test.mjs`, `dayActivities.test.mjs`, `rules.test.mjs`, `tests/e2e/timeshift.e2e.mjs` (נוסף לרשימת CI).
  - **8.96.0 (בקשות הבעלים 2026-11-17): שעות פעילות למקום, וימי הטיסה בלוח השנה.** PR #142 מוזג ובאוויר (2026-11-17): CI ירוק, Deploy + בדיקת האתר החי הצליחו. Android על master ירוק, Release ‏`v1.0.226` יצא. ⚠ לאמת אצל הבעלים: "מלא מגוגל" מול גוגל אמיתי (נבדק רק מול תשובה מדומה). שדה רשות `openHours` על מקום: `{ '0'..'6': [{ from, to }] }` (0 = ראשון; יום בלי טווחים = סגור; `to` לפני `from` = אחרי חצות; אותה שעה = 24 שעות; עד 3 טווחים). לוגיקה טהורה ב־`src/lib/openHours.js` (`weekOf`, `hoursWhyNot`, `hoursNote`, `fromGoogle`, `tidyHours`), ו־`src/lib/placeFit.js` שמאחד עם `event` (`offDay`, `fitWhyNot`, `timeWhy`, `partWhy`, `clockChecked`, `placeNote` עם `quiet`, `stayingIds`). כל המסכים (`ActivitySheet`, `DayPlanner`, `exportDay`, `widgetData`) שואלים את `placeFit` עם המקום עצמו. החלטות הבעלים: שעות לכל יום בנפרד עם הפסקה; כפתור "מלא מגוגל" (`fetchOpeningHours` ב־`distanceApi.js`: `coords.pid` כשה־fp תואם, אחרת `findPlaceLocation`; ID מכתובת בלי שעות → `findPlaceId` לפי שם; Place Details עם `regularOpeningHours`). שעה לפני 05:00 נבדקת כלילה של היום הקודם (כמו `dayMinutes`). החלטות שלי: בכרטיס בלוז רק אזהרה/אדום (שעות רגילות `quiet`), בפרטים שעות היום, בפרטי המקום השבוע (`.hours-week`); בהחלפת ימים פעילות של מקום שסגור ביום השני נשארת (הטקסט ב־toast עדיין "האירועים"). עורך: `OpenHoursField.jsx`. ימי טיסה: `useFlightDays` ב־`CalendarBody` (מ־`trip.outboundFlightDetails.date`/`returnFlightDetails.date` דרך `useTrip`, או `<FlightDays value>` בטופס הטיסות), `.cal-day.is-flight` + `.cal-legend`. בדיקות: `tests/openHours.test.mjs`, `tests/e2e/openhours.e2e.mjs` (נוסף ל־`run-e2e.sh`).
  - **8.97.0 (בקשת הבעלים 2026-11-17): "מלא שעות פעילות מגוגל" לכל הרשימה.** מוזג ובאוויר ב־PR #143 (ראו 8.98.0). סעיף "שעות פעילות" ב"מיון ותצוגה" (`.hours-fill-all`, `.hours-fill-result`), רק עם מפתח מפות ו־`canAdd`. `fillAllHours` ב־`PlanningTab`: `hoursTargets` = מקומות `mayChange` בלי `tidyHours(openHours)` ולא ב־`hoursNone` (state: id → `locationFp`, גוגל בלי שעות בסשן הזה). `WORKER_JOBS` נתיבים במקביל, `fetchOpeningHours` + `fromGoogle`, `updateDoc` רק `openHours` בלי await, ורק אם למקום עדיין אין שעות (`latestFns.current.planById`). שגיאת רשת → `cut`, לחיצה נוספת ממשיכה. החלטות שלי: לא דורס שעות קיימות; בלי אישור לפני ההרצה. בדיקה: שלב אחרון ב־`tests/e2e/openhours.e2e.mjs`. ⚠ לאמת אצל הבעלים מול גוגל אמיתי.
  - **8.100.0 (בקשות הבעלים 2026-11-18): התראה בקרבת מקום, שעות שהוסרו לא ממולאות, הודעה קופצת על עדכון.** PR #145 אושר ע"י הבעלים, מוזג ובאוויר (2026-11-18): Deploy (כולל בדיקת האתר החי), CI ו־Android ירוקים, Release ‏`v1.0.234` יצא. ⚠ לאמת אצל הבעלים במכשיר: התראת קרבה אמיתית (geofence לא נבדק במכשיר, רק קומפילציה ב־CI ובדיקות JS), בקשת "אפשר כל הזמן" ופתיחת המקום מההתראה.
    - **קרבה:** שמור בטלפון (`localStorage` `notify.near`, `src/lib/native/nearPlaces.js`), לוגיקה טהורה ב־`src/lib/nearPlaces.js` (`nearFences`, `tidyNear`, `nearWhyNot`, `nearUntil`). אנדרואיד: `NearPlacesPlugin` (status/askLocation/askBackground/openSettings/setFences), `NearPlaces.java` (SharedPreferences `near_places`, GeofencingClient, התראה בערוץ `near_places`, שקט 6 שע' לכל מקום, שעות היום לפי 05:00), `NearReceiver` (geofence + BOOT_COMPLETED/MY_PACKAGE_REPLACED). תלות `play-services-location:21.3.0`. הרשאות: COARSE/FINE/BACKGROUND_LOCATION. לחיצה: `OPEN_TRIP` עם `placeId` (דרך `TripWidgetPlugin`). סוג `near` ב־`NOTIFY_KINDS`. e2e: `window.__e2eNear` במקום אנדרואיד.
    - **שעות:** `hoursOff: true` על מקום שהוסרו ממנו שעות בעריכה; `hoursTargets` מדלג; שעות שחוזרות מוחקות את הסימון.
    - **עדכון:** `UpdatePrompt.jsx`; `updatePromptDue` (פעם לגרסה, שוב אחרי 24 שע'); בדיקה שקטה בכל `resume`, לכל היותר פעם בשעה; "עדכן עכשיו" פותח הגדרות עם `start` שמתחיל הורדה. e2e: `window.__e2eUpdate`.
  - **8.99.0 (בקשת הבעלים 2026-11-17): שעה חדשה מתאימה גם את הפעילות שלפני.** PR #144 אושר ע"י הבעלים ומוזג (2026-11-17): Deploy + בדיקת האתר החי ו־CI ירוקים. Android על master נכשל ב־429 מ־Maven Central (הורדת תלויות Gradle, לא הקוד; אותו commit נבנה ב־PR), הורץ שוב פעם אחת והצליח, Release ‏`v1.0.232` יצא. ⚠ לאמת אצל הבעלים במכשיר. החלטות הבעלים: רק הקודמת, הסיום שלה נמתח/מתקצר; גם בהחלפת שעה חלופית (אוטומטי) וגם בטופס (מתג `.act-fit` "להתאים את הפעילות שלפני?", כבוי). `fitBefore(items, key, was, now, can)` ב־`dayPlan.js`: הפעילות עם ההתחלה האחרונה לפני ההתחלה הישנה, רק עם טווח, מסתיימת ב־`חדש − max(0, רווח)`; לא כשאין לה אורך, לא קבועה/`shared`/`!can`. ב־`switchTime` (`DayPlanner`) נכתב באותו batch עם `shiftAfter`, וה־toast: "X עד HH:MM · …". בדיקות: `tests/dayPlan.test.mjs`, שלב ביום 2 ב־`tests/e2e/timeshift.e2e.mjs`.
  - **8.98.0 (בקשת הבעלים 2026-11-17): שעות הפעילות של עכשיו על כל כרטיס מקום.** PR #143 (יחד עם 8.97.0) אושר ע"י הבעלים, מוזג ובאוויר (2026-11-17): Deploy + בדיקת האתר החי, CI ו־Android ירוקים, Release ‏`v1.0.230`. החלטות הבעלים: מקום סגור נשאר במקומו באפור; רק בימי הטיול; על הכרטיס מצב עכשיו; לפני הטיול שעות היום. `nowStatus(oh, now)` ב־`openHours.js` (`open`/`closing` ≤ `NOW_CLOSING`=60/`opens` לפני 05:00/`closed` + מתי נפתח), `nowLine`, `todayText`. ב־`PlanningTab`: `tripOn` (`tripRange(trip)` מ־`morningAlerts.js` או תאריך של יום בלוז), `hoursNow(plan)`, `HOURS_TONE`, `hoursPill` בכל שלוש התצוגות (ברשת בלי ה־sub), `.closed-now` (grayscale + שקיפות), `.hours-now` בפרטים. טון חדש `warn` ב־`Pill` (`--c-orange-ink`). בדיקות: `tests/openHours.test.mjs`, `tests/e2e/hoursnow.e2e.mjs` (נוסף ל־`run-e2e.sh`, `page.clock.setFixedTime`).
  - **כלל (בקשת הבעלים 2026-11-10):** בסוף כל משימה להגיד במפורש אם אפשר לעשות /clear (כלומר PROGRESS מעודכן ואין עבודה פתוחה באמצע).
  - 8.93.0 על master: CI, Deploy ו־Android ירוקים, Release ‏`v1.0.216` יצא (נבדק 2026-11-10).
  - **8.94.0 (בקשת הבעלים 2026-11-10): טווח שעות לפעילות. PR #139 מוזג ובאוויר: Deploy (כולל האתר החי), CI ו־Android ירוקים, Release `v1.0.218`.** נשמר ב־`timeLabel` הקיים כ־`'10:00–12:00'` (בלי שינוי מבנה; קוראים ישנים מציגים טקסט). `slotOf` מחזיר עכשיו גם `end` (‏`minutes` = ההתחלה, `part` לפי ההתחלה), `rangeLabel`/`rangeLength`, ו־`overlaps(items)` (Map מפתח → הפריט הקודם שהטווח שלו עוד פתוח) ב־`dayPlan.js`. החלטות הבעלים: שני שדות "משעה"/"עד" (`.act-time-field`, "עד" כבוי בלי התחלה, נפתח על +שעה דרך `suggest` ב־`CustomTimePicker`, התחלה חדשה שומרת אורך); בציר: התחלה ומתחת `.dp-time-end`; טווח שנגמר אחרי סגירת המקום מותר עם אזהרה (`endsLate` ב־`eventFit.js`, גם ב־`eventNote`); תגית "חופף" על פעילות/הזמנה שמתחילה בתוך טווח קודם (בפרטים "חופף ל…"). הזמנה עם שעה: הטווח של הפעילות נשאר אם מתחיל בשעת ההזמנה. בדיקות: `tests/dayPlan.test.mjs`, `tests/eventFit.test.mjs`, שני שלבים ב־`tests/e2e/eventhours.e2e.mjs`.
  - **8.93.0 (בקשת הבעלים 2026-11-10): תאריכים ושעות של מקום בלוח הזמנים. PR #138 מוזג ובאוויר (2026-11-10): Deploy + בדיקת האתר החי הצליחו.** לוגיקה טהורה ב־`src/lib/eventFit.js` (`tests/eventFit.test.mjs`): `onDate`, `timeFits`/`partFits` (מעגלי, גם אחרי חצות), `whyNot` (סיבה בעברית), `eventNote` (`info`/`warn`/`bad`, `text` קצר ו־`full`), `stayingIds` (החלפת ימים). החלטות הבעלים: שעת התחלה בלי סיום אוכפת רק תאריך; אזהרה שעה לפני סגירה / חצי שעה מהפתיחה (חלק יום: כשהוא חורג מהשעות); בהחלפת ימים פעילות של מקום נשארת בתאריך שלה. UI: `offOf` ב־`PlacePicker` (שורה `disabled` + סיבה), `check` ב־`CustomTimePicker` (`Wheel` עם `dim`, OK כבוי), חלקי יום `disabled` ושגיאה + שמירה כבויה ב־`ActivitySheet` (בעריכה רק אם המקום/השעה השתנו), `EventPill` בכרטיס ובפרטים ב־`DayPlanner`, ימים אפורים ב"העברה ליום אחר". ייצוא: `hours` ב־`exportDay` (‏`places` מ־`loadTripExportData`). ווידג'ט: רק אזהרה אחרי השם ב־`rowOf`. e2e: `tests/e2e/eventhours.e2e.mjs` (נוסף ל־`run-e2e.sh`), ו־`pdf.e2e.mjs` בודק "נסגר". ⚠ פתוח: שינוי תאריך של יום לא נחסם (רק תגית אדומה).
  - **8.92.0 (בקשות הבעלים 2026-11-09), PR #137 מוזג ובאוויר (2026-11-09):** Deploy + בדיקת האתר החי הצליחו. ב־smoke של אנדרואיד: `sim={adjust=resize}` בחלון, וווידג'ט התוכנית מציג את הבלוק (11-plan). Release של האפליקציה `v1.0.214` יצא (Android ב־master ירוק).
    - **מקלדת:** הסיבה האמיתית: ל־`AppActivity` לא היה `windowSoftInputMode`, וב־target SDK 36 (edge-to-edge) המקלדת מגיעה כ־insets רק ב־`adjustResize`. בלעדיו `SystemBars` של Capacitor לא מקטין את ה־WebView, והמקלדת כיסתה שדות (ההנחה ב־8.78.0 שזה כבר עובד הייתה שגויה). נוסף `adjustResize`, ו־`android-smoke.sh` בודק `adjust=resize` בחלון (`dumpsys window windows`). `keepFocusVisible.js` נשאר כמו שהוא. ⚠ לאמת אצל הבעלים במכשיר (טופס הזמנה חדשה, שדות נמוכים).
    - **תזכורות:** לחיצה פותחת `ReminderEditSheet` (ב־`ChecklistTab.jsx`; חלונית מעל חלונית התזכורות). השדה למטה רק מוסיף. השעה בשורה (`.reminder-at`) והפעמון (`.reminder-bell`) פותחים `WhenSheet` (‏`ReminderWhen.jsx`), שמירה מיד ב־`setTime`. זמנים מהירים טהורים ב־`src/lib/reminderWhen.js` (בדיקות). הנתונים לא השתנו (`remindAt`).
    - **בלוקים:** `TextView`/`CheckView` ב־`DayBlock.jsx`: 3 שורות (`.dp-block-text.clamp`, נמדד) / 3 פריטים (`CHECK_ITEMS`), "הצג הכל"/"עוד N פריטים". קישור הוא שורה אחת ממילא.
    - **ייצוא:** `src/lib/exportDay.js` (טהור, בדיקות): יום כמו `dayItems` (הזמנות, טיסות, מלון, בלוקים, `optional`). `loadTripExportData` טוען `bookings` ומחשב `day.entries`; PDF/Word/Excel משתמשים בו, ופרק/גיליון "הזמנות" (`SCOPE.bookings`: `all` ו־`planning`). נבדק ב־`pdf.e2e.mjs`.
    - **ווידג'ט:** `rowOf` נותן לבלוק שורה עם `note: true`. `items` בלי בלוקים (ווידג'ט הטיול, ספירה לאחור, מקומות בהוצאה מהירה), ו־`planItems` (רק כשיש בלוקים) עם הבלוקים לווידג'ט התוכנית (`WidgetLists.plan`, בלי עיגול ב־`ListWidgetService`). fixture עם בלוק ו־`expect` ב־`widget-shots.sh`.
    - לא בייצוא עדיין (לשאול את הבעלים אם רוצים): יתרות "מי חייב למי", חלוקה לא שווה ו"בינינו" (דוח ההוצאות ב־PDF מציג סכומים, קטגוריות ומי שילם, לא יתרות); תזכורות; התוכנית האישית ("שלי").
  - **הבא:** לשאול את הבעלים. פתוח מ־8.87.0: פעילויות עצמן עדיין לא נגררות (רק בלוקים).
  - **מיקומים וזמני הגעה אוטומטיים (8.88.0, בקשת הבעלים 2026-11-05), הושלם:**
    - מיקום אחד לכל מקום, שמור עליו: `coords: { lat, lng, fp, src, name?, addr? }`. `fp` = `locationFp` (כתובת+קישורים+שם), `src` = `link`/`address`/`title`/`none` (`t`, נוסה שוב אחרי 3 ימים). הכל טהור ב־`src/lib/placeLocation.js` (בדיקות: `tests/placeLocation.test.mjs`).
    - פתרון: `findPlaceLocation` ב־`distanceApi.js`: קואורדינטות בקישור (`!3d!4d` לפני `@`) → קישור קצר (פרוקסי) → כתובת (Places עם bias לאזור) → שם (Places מוגבל לאזור). ניחוש לפי שם כשיש קישור = זמני: פעם בסשן מנסים שוב את הקישור (`locationJob` → `'link'`). `PLACE_CACHE`/`FOUND_CACHE` הוסרו ונמחקים מ־localStorage.
    - זמן שמור: `distances[<from>]` עם `toAt` + `originFp` (מקום־מוצא: `place_|<lat,lng>`). `travelFresh` פוסל כשאחד הקצוות זז; `travelShowable` מציג ערך ישן בלי `toAt` עד שנמדד מחדש (ובאופליין).
    - עבודה ברקע ב־`PlanningTab` (`nextLocationJob` + לולאה עם `latestFns`): קודם מיקומים, אחר כך זמן הכרטיס מ־`distanceOriginId||'hotel'`. רק כש־`canAdd` (צופה מחשב רק מה שנפתח, בלי לשמור). זיכרון סשן: `triedLoc`/`triedTravel`/`originMemo`, נמחקים כשהחיבור חוזר. הכפתור "חשב ושמור מרחקים" הוסר (החלטה: במקומו שורת מצב ב"מיון ותצוגה").
    - רגליים לכתובת מוקלדת: `trips/{id}/legs/{legDocId(from,to)}` משותף (חוק `aLeg()`, גם ל"הוספה"; נמחק עם הטיול; מאזין אופליין ב־App). ⚠ "מיקום משוער" לפי `src === 'title'` (`guessedLocation`): בלוח הזמנים, בכרטיס ובפרטי המקום.
    - בדיקות: `tests/e2e/locations.e2e.mjs` (קישור קצר שנכשל ואז נפתח, שינוי ממכשיר אחר, מלון שזז, ערך ישן, הוספה כמו שיתוף, רגל משותפת, אפס קריאות במצב יציב). חוקים ב־`tests/rules.test.mjs`.
  - **הרשאת "הוספה" (8.70.0, בקשת הבעלים 2026-10-21):** תפקיד `contributor` ב־`members`. מוסיף הכל עם `createdBy`, עורך ומוחק רק את שלו (`createdBy`, או `addedBy` במקומות ובהזמנות), ומסמן של אחרים (`visited`/`completed`; במקום גם `distances`/`coords`). בלוז: רק פעילויות שלו בתוך המערך (`ownActivities` בחוקים, עד 8 בכתיבה; `onlyOwn` ב־`dayActivities.js` כדי לא לגעת בפעילויות של אחרים). לא ימים, לא `settings`, לא מסמך הטיול. ב־UI: `canAdd` ו־`mayChange(item)` מ־`useTrip()` (`src/lib/roles.js`), `canEdit` נשאר לכל השאר. **כל יצירה חדשה חייבת `createdBy: currentUid`** (גם בווידג'ט, `ExpenseStore.java`). בדיקות: `tests/rules.test.mjs`, `tests/e2e/roles.e2e.mjs`.
  - הכניסה עם Google באפליקציה עובדת (הבעלים אישר ב־2026-10-15). התראות טיסה (N1, `v1.0.19`) ותזכורות בשעה (N2, `v1.0.21`) באוויר. ה־workflows של N2 ב־master ירוקים (Deploy, CI, Android).
  - **תור (בקשות הבעלים, 2026-10-15), לפי הסדר:**
    1. ~~ייצוא וגיבוי בהגדרות~~ (8.28.0).
    2. ~~הרשאות בהגדרות~~ (8.29.0).
    2א. ~~הגדרות מקופלות; מידע חשוב ועריכה מהכותרת לטאב~~ (8.30.0).
    3. ~~מחיקת טיול בטוחה~~ (חוקים #59, UI 8.31.0).
    4. ~~ערכות צבע~~ (8.32.0).
    5. ~~עיצוב מחדש של ה־PDF~~ (8.33.0). **התור של הבעלים הושלם.**
  - **כלל (8.51.1):** אין נתוני טיסה מומצאים. `lookupFlightLive` מחזיר `flight` רק עם `status: 'api'`. רענון וטופס כותבים ב־`updateDoc` רק את השדות שהשתנו (field paths), אף פעם לא `{...tripData}`.
  - **כלל:** מאזין לטיול או לאוספי המשנה שלו עובר דרך `listen()` (`src/lib/listen.js`) ולא `onSnapshot` ישיר. מאזין שנדחה (טיול חדש שעוד לא בשרת) מנסה שוב.
  - N3 (סיכום בוקר, 8.34.0) ו־N4 (ווידג'ט, 8.39.0) הושלמו. ווידג'טים בשפת העיצוב, וארבעה נוספים (8.43.0). שיתוף מגוגל מפות לאפליקציה (8.44.0). ווידג'ט "הוצאה מהירה" (8.45.0).
  - **התראות על הזמנות (8.55.0, בקשת הבעלים 2026-10-19):** סוג `booking` ב־`NOTIFY_KINDS`. `src/lib/bookingAlerts.js` (טהור, בדיקות ב־`tests/bookingAlerts.test.mjs`), ו־`App` מאזין ל־`bookings` של כל הטיולים כמו בתזכורות. ברירת מחדל 08:00 ביום ההזמנה; בהגדרות שעה (`notify.bookingTime`) ו"ביום ההזמנה"/"יום לפני" (`notify.bookingDay`). הזמנה בשעה מוקדמת משעת ההתראה עוברת ליום לפני. כל חברי הטיול, לא על הזמנה שבוטלה. לחיצה פותחת את `bookings`.
  - **N5 (Push) (8.52.0):** החלטות הבעלים (2026-10-16): אנדרואיד בלבד; על הצטרפות, הוצאה, מקום או פעילות, ושינוי בטיסה או במלון; התראה מקובצת לכל אדם (30 דקות, `tag` מחליף); פעיל כברירת מחדל עם מתג בהגדרות. השרת: `functions/` (‏`index.js` טריגרים, `handlers.js` למי, `push.js` מה), פריסה ב־`functions.yml`. הפריסה הראשונה (2026-10-16) נכשלה ב־503 מיד אחרי הדלקת ה־APIs, וה־CLI יצא 0, ולכן `functions.yml` מנסה שוב עד שכל הפונקציות מופיעות ב־`functions:list`. אין הרשאה להריץ workflow ידנית (403): פריסה מחדש רק דרך push ל־master שמשנה את `functions/` או את ה־workflow. האמולטור לא מעביר את זהות הכותב לטריגרים, ולכן הבדיקות קוראות ל־handlers ישירות.
  - **סיכוני הנתונים תוקנו** (בקשת הבעלים, 2026-10-15): קטגוריות (8.46.1), צ'קליסט (8.46.2) ולוח הזמנים (8.47.0). ראו "כתיבות במקביל" למטה.
  - **הבא:** אחרי N5 לשאול את הבעלים. רעיונות פתוחים ב"סקירה כללית (2026-10-16)" למטה.
  - **הוצאות (8.61.0, בקשת הבעלים 2026-10-20):** כרטיס גדול בראש הטאב (`ExpenseHero`) במקום הכפתור "סיכום", ולחיצה פותחת חלונית "סיכום הוצאות" (`ExpenseSummarySheet`, שניהם ב־`src/components/ExpenseSummary.jsx`). כל המספרים מ־`src/lib/expenseSummary.js` (טהור, `tests/expenseSummary.test.mjs`).
    - החלטות הבעלים: כרטיס + חלונית; הרשימה נשארת לפי קטגוריה; נוסף "מי מעביר למי".
    - "לאדם" מתחלק בין חברי הטיול ומי ששילם ועזב. הוצאה בלי `paidBy`: בטיול של אחד היא שלו, אחרת "בלי משלם".
    - **8.68.0 (בקשת הבעלים):** הוסרו "לאדם" ו"ממוצע ליום". `byPerson` (חלק, שילם, יתרה) ו־`myShare`; הוצאה שלא חולקה היא של המשלם. "שלי" בסיכום = `expenseSummary(personalExpenses(...))`, כל הוצאה מוקטנת לחלק שלי (`part`).
    - **חלוקה (8.62.0, בקשת הבעלים):** חוב נוצר רק מהוצאה שהמשלם חילק. שדות רשות בהוצאה: `splitWith` (uid, או `'name:<שם>'` למי שלא בטיול, `GUEST` ב־`expenseSummary.js`) ו־`splitSelf` (ברירת מחדל true; false = "רק הם"). `splitGroup(e, payer)` מחזיר את הקבוצה. השמות לבחירה נגזרים מ־`splitWith` של הוצאות הטיול (בלי מסמך נוסף, עובד באופליין). סעיפי "סיכום מלא" נסגרים, המצב ב־localStorage ‏`expenses.summaryFolded`.
    - בשורה: התיאור (או המקום המקושר, או הקטגוריה), התאריך, והסכום בגדול בצד השני (`trailing`). עזרים משותפים ב־`src/components/expenseStyle.js`.
    - מבנה ההוצאה, הקטגוריות והמטבעות לא השתנו, ולכן הווידג'ט לא הושפע. בדיקה: `tests/e2e/expenses.e2e.mjs` (ב־CI, שערים קבועים €1=$1=₪4).
    - בסולם הגדלים נוסף 40 ("hero"), רק לסכום בכרטיס.
  - **ווידג'ט ההוצאות שומר בלי האפליקציה.**
    - איך: `ExpenseStore.java` מחליף את אסימון הרענון שהאפליקציה מעבירה (`saveWidgetAuth` ב־`App.jsx`) ב־ID token, וכותב ב־REST `commit` עם `exists:false`.
    - איפה האסימון: `prefs` בשם `expense_auth`, מחוץ לגיבוי.
    - בלי רשת או בלי כניסה ההוצאה נכנסת לתור. את התור שולחים `ExpenseFlushJob` (כשיש רשת) ו־`sendWidgetExpenses` (בפתיחת האפליקציה).
    - מבנה המסמך זהה ל־`ExpensesTab.jsx`. **שינוי במבנה ההוצאה צריך להיעשות גם ב־`ExpenseStore.expense`.**
  - **ווידג'טים בהיר/כהה (8.46.0):** הם הולכים לפי ההגדרה באפליקציה (`theme` בתמונת המצב).
    - לכל פריסה ולכל ציור יש עותקים `_light` ו־`_dark` שנוצרים ב־`scripts/widget-layouts.py`.
    - ציור חדש לווידג'ט צריך להיכנס ל־`THEMED`, וסגנון טקסט חדש ל־`STYLE_COLOR`. אחר כך מריצים שוב את הסקריפט.
  - **ווידג'ט לפי טיול (8.51.0):** `WidgetTrips` קובע לאיזה טיול שייך כל ווידג'ט, ו־`WidgetTripActivity` הוא מסך הבחירה. `WidgetKit.momentOf(ctx, widgetId)` מכבד את השיוך.
  - **מטבעות לווידג'ט ההוצאות (8.53.0):** במסך ההגדרות שלו (`WidgetTripActivity`) בוחרים טיול ומטבעות, ושומרים ב"שמירה".
    - הרשימה נשמרת לכל ווידג'ט ב־`expense_widget` בשם `curs_<id>` (`ExpenseWidget.own`/`setOwn`). כשהרשימה זהה לזו של הטיול לא שומרים אותה, והיא ממשיכה להתעדכן לפי הטיול.
    - תמונת המצב מכילה `currencies`, כל המטבעות מ־`CURRENCY_META`, ו־`rates` לכולם.
  - **תזכורת מהווידג'ט (8.56.0):** "+" פותח את `ReminderSheetActivity`. הוא כותב דרך `ExpenseStore.reminder` (`coll: "reminders"`, מזהה `rem-<זמן>`), ו־`sendWidgetWrites` (‏`addReminder`) שולח מהאפליקציה. `WidgetLists.added` מציג את התזכורת עד שהיא נשלחה ומופיעה בתמונת המצב. השם והתמונה עוברים עם ההתחברות (`saveWidgetAuth`).
  - **שדות ובוררים (8.58.0, בקשת הבעלים: "אין אלמנט שלא מעוצב"):** כל שדה הוא `.form-control` (אריח עם קו ושפה, טוקנים `--field-*` ב־`index.css`). אין `<select>` או `input type=date/time` של הדפדפן: רשימה = `CustomDropdown`, תאריך/שעה = הבוררים ב־`CustomDatePicker.jsx`. שדה שפותח בורר הוא `PickerField` (אייקון באריח בתחילתו, גם בעמודה צרה). בורר השעה הוא `Wheel`: הרשימה מצוירת כמה פעמים, וכשהגלגל נעצר מחוץ לעותק האמצעי הוא קופץ לאותו מספר בעותק האמצעי (לופ). הערך = השורה בפס האמצעי.
  - **זמני הגעה מכל מקום (8.59.0, בקשת הבעלים 2026-10-20):** בחלונית מקום, `.travel-from` פותח "יוצאים מ…" (המלון מוצמד, שאר המקומות לפי קרבה בקו אווירי, חיפוש).
    - השדה החדש `travelFrom` במסמך המקום: `'hotel'`, מזהה של `distanceOrigins`, או `place_<id>`. הזמנים נשמרים ב־`distances[<אותו מפתח>]`. בלי השדה, החלונית מודדת מ־`distanceOriginId`.
    - **רק החלונית** (`sheetOriginKey`) משתמשת בו. הכרטיס, המיון והלוז נשארים על `distanceOriginId || 'hotel'` (החלטת הבעלים).
    - שדה חדש ולא ערך חדש ב־`distanceOriginId`, כי APK ישן היה מודד מהמלון וכותב לאותו מפתח.
    - קואורדינטות בלי רשת: `knownPlaceCoords` ב־`distanceApi.js`.
    - **קבוצות לפי קטגוריה (8.60.0):** באותו סדר כמו `categories` ברשימה, הקרובים קודם בכל קבוצה. קבוצה נסגרת מהכותרת (`SectionHeader`), והמצב נשמר ב־`localStorage` בשם `origin_folded_<tripId>`. בחיפוש כל הקבוצות פתוחות.
  - **קבוצות בתכנון (8.63.0, בקשת הבעלים 2026-10-21):** כל קבוצה היא `<section className="plan-group">`. **מ־8.69.0 (בקשת הבעלים) כותרת של קטגוריה צמודה לראש האזור** (`.plan-group-head.stuck`, `top: -16px` מבטל את ה־padding של `.app-content`, גובה `--plan-head-h`), והסרגל (`.plan-toolbar-dock.under-head`) מתחתיה. כשהיא צמודה `PlanningTab` שם עליה `data-stuck` ו־`--tex-at` (בגלילה), וה־CSS מצייר את רקע האפליקציה ואת הטקסטורה מיושרת לזו של `.app-container::before`. בתוך הרשימה אין לה רקע. כשמחולק לקטגוריות (`catGrouped`) הכרטיס בלי שם הקטגוריה ובלי האייקון. קיפול קטגוריות נשמר ב־`plan_cats_folded_{tripId}`.
  - **"חובה"/"להזמין" (8.67.0):** בראש הכרטיס, ליד הספח. "להזמין" אדום מלא. **מ־8.69.0** `.pstub-main` הוא grid (שורות `1fr auto 1fr`): `.pstub-body` (השם, הסימון והשאר) באמצע הגובה, ו־`.pstub-flags` בעמודה משלו לאורך כל השורות, למעלה.
  - **ערכות נושא לקטגוריות (8.69.0, בקשת הבעלים):** `src/lib/categoryTheme.js` (טהור, `tests/categoryTheme.test.mjs`) מחזיר מפתח לפי שם הקטגוריה ואז האימוג'י. `data-ct` על החלק שנושא את הרקע (`.pstub-main`, שורה, אריח), והטקסטורות ב־`index.css` (`[data-ct="…"]`, מסכה בצבע `--c`). קישוט: `THEMES[k].ornament` → `.ct-ornament.ct-santa` (על `.pstub-wrap`, כי הכרטיס עם mask). `getCategoryColor` נופל ל־`hue` של הנושא לפני הסגול. לא על כרטיס שביקרו בו. נושא חדש: כלל ב־`RULES` + טקסטורה ב־CSS.
  - **ברירת מחדל לתצוגה (8.69.0, בקשת הבעלים):** מפתחות חדשים `planLayout2_{tripId}`/`planGroupBy2_{tripId}` כדי שכולם יתחילו ב"עמודת זמן" + קטגוריה; הישנים נמחקים.
  - **טווח בכרטיס (8.70.1, בקשת הבעלים):** טווח תאריכים עם שעה = כל יום בשעות האלה. `placeWhen` מחזיר `top`/`main`/`sub` (העמודה והעלה), `until` (תגית), `line` (רשת, aria); ב־`daily` העמודה "כל יום / שעה / עד שעה" והתאריכים בתגית.
  - **מצב התאריך (8.71.0, בקשת הבעלים):** `src/lib/whenState.js` (טהור, `tests/whenState.test.mjs`) מחזיר `upcoming`/`live`/`past` לפי השעה. `placeWhen(ev, now)` מחזיר `state` ו־`past` ממנו. `WhenDot` (‏`.when-dot`) לפני השורה העליונה בעמודה ובעלה, ובמקום האייקון בשבב. בלי שעת סיום: `live` לשעה (`POINT_MINUTES`). `now` ב־`PlanningTab` מתעדכן כל דקה וכשהאפליקציה חוזרת לחזית.
  - **"טווח" בטופס (8.69.0, בקשת הבעלים):** `whenRange` בטופס; `CustomDateRangePicker`/`CustomTimeRangePicker` ב־`CustomDatePicker.jsx`. **מ־8.71.1** בלי תאריך קודם הבורר נפתח ריק (לא "היום"), והלחיצה הראשונה היא ההתחלה; ימים לפני ההתחלה `.before-range` (אפור, `range` ב־`CalendarBody`). הסיום נשמר רק כשהמתג דלוק (`endDateOn`/`endTimeOn`), לכל קטגוריה. סוף = התחלה לא נשמר.
  - **חלוקה לא שווה ו"שולם" (8.77.0, בקשת הבעלים 2026-11-03):** החלטות הבעלים: סכומים עם איזון אוטומטי; סימון גם בכל הוצאה וגם בסיכום. שדות רשות חדשים בהוצאה: `splitAmounts` (‏`{ id: סכום }`, במטבע ההוצאה, **רק מי שהוקלד**; השאר מתחלקים ביתרה, `allocateSplit`) ו־`splitPaid` (מערך ids שהחזירו למשלם, נכתב רק ב־`arrayUnion`/`arrayRemove`). `splitParts(e, payer)` מחזיר חלקים כשבר מסכום החלקים (עמיד לסכום שגרסה ישנה שינתה). **ההתחשבנות לפי זוגות** (החלטה שלי, כדי ש"שולם" יתאים למה שמוצג): `transfers` (עם `open`) ו־`withMe` (‏`balance`, `back`, `open`, `closed`) ב־`expenseSummary`; `settle()` הוסר. "שולם" ב־`markPaid` (‏`ExpensesTab`), מוצג רק כש־`mayChange` על כל ההוצאות (`canMark`). בחלונית החלוקה המשלם הוא שורה עם סימון (במקום ה־Segmented "רק הם"). מתחת ל־400px "שילם" יורד מתחת לסכום. גרסה ישנה (APK שלא עודכן) רואה חלוקה שווה ומתעלמת מ"שולם" עד העדכון. פתוח: מי שב"הוספה" לא יכול לסמן "שולם" על הוצאה שלא הוא יצר (צריך חוק, PR נפרד) — לשאול את הבעלים אם צריך.
  - **"הכל שולם" (8.77.1, בקשת הבעלים):** "✓ שולם" בכפתור נקרא כמצב, והכותרת נשארה "מגיע לך". עכשיו הכפתור `PaidButton` מקבל `text`: "קיבלתי"/"העברתי"/"סגירה" (וב"כולם" בין אחרים "סמן ששולם"). ב־`MySettle` כשאין פתוח ויש סגור: "הכל שולם" (tone `up`), ושורת "קיבלת/העברת" מ־`withMe[].back`; חלקי: "כבר שולם: …". `BalanceTile` בכרטיס ו־`Settle` ב"כולם" אומרים "הכל שולם" באותו מצב.
  - **0 בחלוקה ומקלדת (8.78.0, בקשת הבעלים 2026-11-04):** שדה החלק בחלונית החלוקה שומר טיוטה בזמן הקלדה (`partDraft`), כך שאפשר למחוק עד ריק ולהקליד 0 (קודם ריק קפץ חזרה לחלק השווה). ב־`fieldsOf` חלק 0 של המשלם נשמר כ־`splitSelf: false` בלי החלק שלו. **מקלדת:** `src/lib/keepFocusVisible.js` (מותקן ב־`main.jsx`) — אחרי `focusin` ו־`resize` גולל את ה־scroller הקרוב (לא `scrollIntoView`) כך שהשדה מעל המקלדת ומעל `.sheet-footer` דביק. ב־`index.html` נוסף `interactive-widget=resizes-content`. באפליקציה Capacitor 8 (`SystemBars`) כבר מקטין את ה־WebView לפי המקלדת. בדיקה ב־`tests/e2e/expenses.e2e.mjs` (מסך שמתקצר עם שדה ממוקד).
  - **התחשבנות פרטית והחזר חלקי (8.80.0, בקשת הבעלים 2026-11-04):** החלטות הבעלים: כל אחד רואה רק את שלו, **הבעלים בלבד** (`isOwner`) רואה הכל; גם "בינינו" וגם "מי מעביר למי" ב"כולם"; בשרת.
    - **כלל:** קוראים `payments` רק דרך `paymentQueries` (`src/lib/paymentsQuery.js`): לבעלים כל האוסף, לאחרים שאילתה לכל שדה (`from`/`to`/`createdBy` == אני) ו־`mergeById`. מאזין על כל האוסף נדחה לחבר שאינו בעלים. בשימוש ב־`ExpensesTab`, במאזינים לאופליין ב־`App.jsx` ובגיבוי.
    - החוקים: `seesPayment` ב־`firestore.rules` (קריאה, יצירה, עדכון ומחיקה; עורך לא משנה רישום שאינו שלו). בדיקה ב־`tests/rules.test.mjs`. APK ‏8.79.0 של מי שאינו בעלים מאזין לכל האוסף, ולכן אחרי החוקים "בינינו" ריק אצלו עד העדכון.
    - "כולם" בסיכום: `Settle` רק עם `seesAll` (בעלים). ההוצאות עצמן (וגם החלוקות) עדיין גלויות לכל חברי הטיול.
    - **"קיבלתי"/"העברתי":** `PaidButton` עם `onSettle` פותח `SettleSheet` (‏`PaymentsPanel.jsx`): פרטי החוב, סכום (ברירת מחדל: כל החוב בשקלים; במטבע אחר מומר) והערה. כל הסכום = `markPaid` כמו קודם, ועם הערה או מטבע אחר גם רישום `gave` עם `settled: true`. חלק = רישום `gave` פתוח מהחייב לזכאי. "סגירה" (מאוזן) נשאר בלי חלונית. ביטול הסימון פותח גם רישום סגור כזה (הוא נשאר כהעברה; אפשר למחוק אותו ב"בינינו").
  - **"בינינו" (8.79.0, בקשת הבעלים 2026-11-04):** החלטות הבעלים: מתג בראש הטאב; נכנס לחישוב; "שילם על" הוא חוב ולא הוצאה; ~~כל חברי הטיול רואים~~ (מ־8.80.0 רק הצדדים והבעלים). אוסף `trips/{id}/payments`: `{ kind: 'for'|'gave', from, to, amount, currency, note, settled, createdAt, createdBy }` (גם `name:<שם>`). שני הסוגים = כסף מ־`from` ל־`to`, ולכן `to` חייב יותר. ב־`expenseSummary(…, { payments })` הם נכנסים לזוגות (`debt`/`moved` ב־`withMe` בשביל "הועברו X מתוך Y"), ו־`settled` נסגר עם "קיבלתי"/"העברתי" (`markPaid` עם `{ paymentId }`). רק חוב סגור נספר ב־`back`. UI: `src/components/PaymentsPanel.jsx` (‏`PaymentsView` משתמש ב־`MySettle` המיוצא מ־`ExpenseSummary.jsx`, ו־`PaymentSheet`), ו־`CurrencySheet.jsx` משותף לשני הטפסים. ב"בינינו" אין כרטיס סך (החלטה שלי, פחות עומס). הוספתי את `payments` ל־`addsHere` בחוקים, ל־`deleteTripFully`, ל־offline ב־`App.jsx` ול־`backupTrip.js`. **פתוח:** אין Push על רישום חדש (צריך טריגר ב־`functions/`), והרישומים לא בייצוא ל־PDF/Excel.
  - **סיכום הוצאות פשוט (8.76.0, בקשת הבעלים 2026-11-03):** "שלי" = `Headline` "שילמתי" (`paidSummary` = `expenseSummary(paidExpenses(...))`, מה ששילמתי שלם, גם כשחולק), `Settle` (ההתחשבנות, כותרת מימין מעל הסכום) ו־`Breakdown` לפי קטגוריה. "כולם" = סה"כ, `Settle` (מי מעביר למי), `Breakdown` עם כפתור `.expense-by` שפותח בחירה: קטגוריה / מי ששילם / מטבע (localStorage ‏`expenses.summaryBy`). שורות הפילוג `.share-row` (שם וסכום, פס לפי החלק מהכל, אחוז). הוסרו: "החלק שלי", "ההוצאות הגדולות", "לכל משתתף", סעיפים מתקפלים, `personalExpenses`. **סף "מאוזן" = `SETTLED` (חצי אגורה)**, ו־`shekels` מציג אגורות מתחת ל־₪10 (חוב של 30 אגורות הוצג "מאוזן" כשהסף היה חצי שקל; כנראה זה מה שהבעלים ראה).
  - **"שכחתי את הקוד" (8.76.0):** `useAuth().reauthenticate()` (ווב: `reauthenticateWithPopup`; אפליקציה: Google נייטיב ואז `reauthenticateWithCredential`; ב־e2e ‏`e2eReauth` מ־`firebase.js`). חשבון אחר נכשל ב־`auth/user-mismatch`. אחרי זה קוד חדש בלי הישן: בהגדרות (`DeleteCodeSettings`, `reset`) ובחלון המחיקה (`codeReset` ב־`App.jsx`, אז `firstCode`). הודעות: `reauthError` ב־`deleteCode.js`. החוקים לא השתנו (רק המשתמש עצמו כותב ל־`users/{uid}/private`).
  - **חיפוש ב־`CustomDropdown` (8.76.0):** מעל `SEARCH_MIN` (8) אפשרויות, שדה חיפוש דביק בראש הרשימה; פוקוס אוטומטי רק עם עכבר. עם `addable`, טקסט שאין לו התאמה מדויקת מקבל "הוסף "…"" (אותו `onCommit`). בזה נסגר הפריט האחרון של C8.
  - **מטבעות לטיול (8.75.0, בקשת הבעלים 2026-11-02):** `tripCurrencies(trip, DEFAULT_CURRENCIES)` (‏`src/lib/destinationCurrency.js`) בטופס ההוצאה ובווידג'ט: לפי היעד, ואחריו `trip.expenseCurrencies` (שדה רשות חדש, `arrayUnion` כשמוסיפים מטבע מ"כל המטבעות"; מי שאינו עורך שומר ב־localStorage ‏`expenseCurrencies_<tripId>`). `destinationCountry` נופל לטקסט של `destination`/`name` (טבלת `PLACES`, עברית ואנגלית, גם עם תחילית "ב"). הוצאה חדשה מתחילה ב־`destinationCurrency(trip)`. מסמך הטיול עובר לטאבים כ־`trip` ב־`TripContext`. המקום מהתכנון בראש הטופס (החלטת הבעלים), "עוד פרטים" ירד.
  - **תכנון אישי (8.74.0, בקשת הבעלים 2026-11-02):** החלטות הבעלים: רק אני רואה; במצב "שלי" המשותף מוצג מעומעם. נשמר ב־`trips/{id}/personal/{uid}/days/{date, או id_<dayId>}` (מערך `activities` כמו ביום משותף), החוק ב־`firestore.rules` מתיר רק ל־uid עצמו כשהוא חבר (כל תפקיד). `dayActivities.js` מקבל יום כ־`{ ref, upsert: true }` (הכתיבה הראשונה יוצרת את המסמך). `personalItems` ב־`dayPlan.js`. המצב ב־localStorage ‏`dayMode_<tripId>`. ב"שלי" אין FAB "יום חדש" ואין תפריט יום. הגיבוי והייצוא לא כוללים את התכנון האישי (פרטי); מחיקת טיול משאירה אותו יתום ובלתי נגיש.
  - **הוצאות (8.74.0, בקשת הבעלים):** טופס קצר (`.exp-amount`, `.exp-split`, "עוד פרטים"); המטבע, החלוקה והמקום נבחרים בחלוניות מעל הטופס. הסיכום נפתח על "שלי" (`Headline`, `MyBalance` ב־`ExpenseSummary.jsx`). מבנה ההוצאה לא השתנה, ולכן ווידג'ט ההוצאות לא הושפע. החלטות הבעלים: מתג שלי | כולם; מקום והערות מקופלים.
  - **ווידג'ט התוכנית (8.74.0, בקשת הבעלים: לעדכן ווידג'טים עם כל שינוי):** `daysOf` ב־`widgetData.js` בונה את היום דרך `dayItems`/`personalItems`, כולל הזמנות, טיסות, מלון ו־`personalByTrip` (מאזין חדש ב־`App.jsx`). מבנה הפריט לווידג'ט לא השתנה (`time`, `title`, `placeId`, `visited`), ולכן אין שינוי ב־Java.
  - **כלל (בקשת הבעלים 2026-11-02, חוזק ב־2026-11-09: "וזה הכי חשוב"):** בכל פיצ'ר או שינוי בנתונים, לבדוק ולעדכן באותו PR: (1) **הווידג'טים** (`widgetData.js` + ה־Java, כל ווידג'ט שקורא את הנתון), (2) **ה־PDF** וגם Word/Excel (`exportTrip.js`, `exportDay.js`), (3) סיכום הבוקר. לכתוב ב־changelog מה עודכן בהם, או למה לא.
  - **בלוקים חופשיים (8.87.0, בקשת הבעלים 2026-11-05):** החלטות הבעלים: בלוח הזמנים בין הפעילויות; טקסט, רשימת סימון, קישור; לפי המתג משותף/שלי. רשומה במערך `activities` עם `block` ובלי `title` (כך הקוראים לפי `title` מדלגים), מיקום = `after` (מפתח הפריט מעליו, בלי `sh:`; null = ראש היום) ו־`order` בין הבלוקים אחרי אותו פריט. `placeBlocks`/`blockDrop`/`isBlock`/`baseKey` ב־`dayPlan.js` (טהור, בדיקות), `newBlock`/`cleanBlock`/`emptyBlock` ב־`src/lib/blocks.js`, UI ב־`DayBlock.jsx`, גרירה ב־`DayPlanner` (‏`startDrag`/`dragUpdate`/`endDrag`, `data-item` על כל שורה, `data-day` על שבבי הפס, `elementsFromPoint`). `updateActivity` מקבל `rank` (מקום חדש). ~~בלוקים לא בייצוא~~ (8.92.0). **פתוח:** פעילויות עצמן עדיין לא נגררות (רק בלוקים).
  - **זמני הגעה (8.86.0, דיווח הבעלים 2026-11-05):** רגל ממקום למקום נמדדת מהמקום הקודם (`fetchPlanDistances(to.plan, 'place_<id>')`, מפתח `<to>_place_<from>`), ונבדק ב־e2e (`routeLog` ב־`schedule.e2e.mjs`). הבעיה הייתה מיקום של מקום בלי כתובת/קישור: `findPlaceCoords` מחפש לפי השם. עכשיו הוא שומר גם מה נמצא (`gmaps_found_v1_<id>` ב־localStorage), `nameOnlyLocation(plan)` ב־`distanceApi.js`, ⚠ בשבב (`.dp-leg-guess`) והסבר בפרטים (`.dp-guess`). כל שבב אומר מאיפה. `fetchStopLeg` שומר `originKind`, ו־`fromLabel(stop, v)` אומר "ממרכז העיר" כשהמלון נפל למרכז. **עלות:** Routes ‏2 קריאות לרגל (הליכה ותחבורה), נשמר על המקום ב־Firestore; Places לפי שם נשמר ב־localStorage. ל־Google יש מכסה חינמית חודשית לכל SKU ‏(Essentials ‏10,000, Pro ‏5,000).
  - **הודעות (8.85.0, בקשת הבעלים 2026-11-05):** `src/ui/Toast.jsx` הוא הרכיב היחיד של הודעה זמנית (כרגע רק ב־`DayPlanner`). `ToastBody` עם `key={id}`. פס `.toast-left` (אנימציה באורך `--toast-ms`, רצה גם ב־reduced motion), נעצר כשלוחצים או כשהעכבר מעל (`held`), והטיימר סופר רק את הזמן שנשאר. החלקה: `--dx` ב־transform, מעל 30% מהרוחב או 0.5px/ms = `gone`. **הודעה זמנית חדשה בכל מקום באפליקציה צריכה להשתמש ב־`Toast`.**
  - **כרטיס פעילות (8.84.0, בקשת הבעלים 2026-11-05):** בלי הפס `.dp-card::before`. שדה רשות `optional: true` בפעילות (כבוי = אין שדה): מתג בפרטי הפעילות ובטופס (`ActivitySheet`), `.dp-card.optional` מקווקו ותגית "אופציונלי"; בווידג'ט "(אופציונלי)" אחרי השם (`rowOf` ב־`widgetData.js`). הערה ליום = `description` של הפעילות, נערכת ישר בפרטים (`DayNote`, נשמרת ב־blur, בכפתור ובסגירה). **כלל:** שינוי מהפרטים עובר דרך `patched()` (מטמון ברמת המודול `wrote`) כדי ששני שינויים רצופים (הערה ואז מתג) לא ייבנו על אותו עותק ישן; העותק החדש מנצח ב־`shownRows` (‏`updatedAt`, ובתיקו האחרון במערך).
  - **"פעילות חדשה" ויום בסוף הפס (8.83.0, בקשת הבעלים 2026-11-05):** ה־FAB בלוח הזמנים = "פעילות חדשה" (‏`setForm`, כשיש יום ו־`canAdd || personalMode`); `.dp-add` בתחתית היום הוסר. יום חדש = `.dp-chip.next` (אפור) בסוף הפס, רק ל־`canEdit` ולא ב"שלי": `nextDate(days, out, ret)` ב־`dayPlan.js` (אחרי היום האחרון עם תאריך ואחרי טיסת החזור), נכתב דרך `newDays`/`restoreDays` (מזהה `day-<date>`). בלי שום תאריך: `handleAddDay` (יום בלי תאריך). "שינוי תאריך" בתפריט היום: `DatePickerDialog` (‏`CustomDatePicker.jsx`, `taken` = תאריכים של ימים אחרים, מושבתים), `order` מ־`orderFor` (מקום לפי תאריך), עם "ביטול". ה־title לא מתעדכן כשהתאריך משתנה.
  - **כמה חלקי יום (8.82.0, בקשת הבעלים 2026-11-04):** `timeLabel` עדיין שדה אחד: `partsLabel` ב־`dayPlan.js` נותן "בוקר–ערב" (רצופים) או "בוקר, ערב". `slotOf` מחזיר עכשיו גם `parts` (מערך), ו־`part` הוא הראשון, כך שהמיון, הקבוצות, `activityRank` והווידג'ט עובדים בלי שינוי. בטופס (`ActivitySheet`, `togglePart`) כל חלק נדלק ונכבה לבד. APK ישן מציג את התווית כטקסט חופשי.
  - **ימי הטיול נשארים (8.81.0, בקשת הבעלים 2026-11-04: "ימי הטיול חייבים להישאר לא משנה מה", אחרי מחיקה בטעות של יום 1):** אין מחיקת יום. "ניקוי היום" (`clearActivities`/`putBack` ב־`dayActivities.js`) מוציא את הפעילויות חוץ מ־`anchoredIds`, עם "ביטול". תאריך בלי יום (`missingDates` ב־`dayPlan.js`: טווח הטיסות + חורים בין ימים) מופיע בפס כ־`.dp-chip.missing`, ולחיצה מחזירה אותו (`placeDays` → `restoreDays`, מזהה `day-<date>`, `merge` כדי ששני טלפונים יכתבו מסמך אחד). "לפי טיסה" רק מוסיף תאריכים חסרים. "הסרת היום" רק ליום ריק בלי תאריך או מחוץ לטווח הטיסות.
    - **פתוח:** APK ישן עדיין מוחק ימים, עד שהוא מתעדכן. חסימה בחוקים (אסור למחוק יום עם `activities`) תשבור את `deleteTripFully`, שמוחק ימים מהלקוח; צריך לפתור את זה קודם (למשל סימון `deleting` על הטיול). לא בוצע.
    - הפעילויות של היום שנמחק לא שוחזרו: אין גיבוי אוטומטי בשרת (רק "ייצוא וגיבוי" ידני).
  - **לוח זמנים חדש (8.73.0, בקשת הבעלים 2026-11-02):** `src/components/DayPlanner.jsx` במקום `DayCard` (התצוגה המקוצרת והגרירה ירדו). החלטות הבעלים: פס ימים + יום אחד; כל הזמנה עם תאריך ביום שלה; זמן הגעה מהתחנה הקודמת עם אפשרות לשנות; חלק ביום + שעה.
    - הלוגיקה טהורה ב־`src/lib/dayPlan.js` (`tests/dayPlan.test.mjs`): `dayItems` (פעילויות + הזמנות/טיסות/מלון לפי תאריך, מסודר לפי `slotOf(timeLabel)`), `groupItems`, `anchoredIds`, `swapDayFields`, `legKey`.
    - **הזמנות, טיסות ומלון לא נשמרים ביום** אלא נגזרים לפי תאריך, ולכן החלפת ימים לא מזיזה אותם. פעילות שהמקום שלה מוזמן לתאריך היום "נעוצה": בהחלפה היא עוברת למסמך שמקבל את התאריך (`swapDays` ב־`dayActivities.js`), ואי אפשר להעביר אותה ליום אחר.
    - החלפה = שני מסמכי הימים מחליפים `order`/`date` (ו־title רק אם הוא "יום N"). הודעה (`src/ui/Toast.jsx`) עם "ביטול".
    - שעה: עדיין `timeLabel` בלבד (חלק יום או `HH:MM`), כדי שהווידג'ט, סיכום הבוקר, הייצוא ו־APK ישן יעבדו. `activityRank` ב־`morningAlerts.js` מסדר כמו הלוז.
    - זמני הגעה: למקום מהמלון/ממקום = המדידה של המקום (`fetchPlanDistances`, נשמר ב־`distances`); כל השאר (כתובת ידנית, הזמנה בלי מקום) נמדד ב־`fetchStopLeg` ונשמר רק בזיכרון. בחירת נקודת יציאה נשמרת בפעילות: `travelFrom` (`'hotel'`, מזהה נקודה, `place_<id>`; ריק = התחנה הקודמת).
    - בחירת מקום: `src/components/PlacePicker.jsx` (חיפוש, קבוצות), בטופס פעילות (`ActivitySheet.jsx`) ובטופס הזמנה. מקום שנבחר מוריד את השדות הכפולים (שם/קטגוריה/כתובת), והשמירה לוקחת אותם מהמקום.
    - הסוגים והסטטוסים של הזמנה עברו ל־`src/components/bookingKinds.js`.
  - **התראה למקום (8.72.0, בקשת הבעלים 2026-10-26):** רק למקום עם `event.startDate`, ורק באפליקציה (`ALARMS_ON` ב־PlanningTab; ה־e2e מדליק עם `window.__e2eAlarms`). נשמרת בטלפון ב־localStorage ‏`notify.places` (`src/lib/native/placeAlarms.js`), לא במסמך, ולכן אין שינוי בחוקים, זה עובד באופליין ולא נוגע בשאר המשתתפים. סוג `place` ב־`NOTIFY_KINDS`. האפשרויות המוכנות והתזמון ב־`src/lib/placeAlerts.js` (טהור, `tests/placeAlerts.test.mjs`). החלונית: `src/components/PlaceAlarmSheet.jsx`. `tidyPlaceAlarms` רץ על snapshot מהשרת: מוחק התראות של מקום שנמחק או שזמנן עבר, ומעדכן את השם. לחיצה על התראה פותחת את המקום (`extra.placeId` → `openPlaceId`).
  - **קישורים בטופס המקום (8.72.0):** `.link-composer` (כתובת קודם), שנהיה `.ready` כשיש כתובת, ואז הכפתור מהבהב. שמירה עם כתובת שלא נוספה (או עריכה פתוחה) שואלת "הוסף ושמור" / "חזרה לטופס", דרך `formLinks` ב־`handleAddSubmit`.
  - **כפילויות (8.67.0):** `src/lib/placeDuplicates.js` (טהור, `tests/placeDuplicates.test.mjs`): אותו שם (`nameKey`) או אותו `address` (`placeKey`), union-find. סימון "כפילות" בכל הפריסות. `.plan-dup-notice` מעל הרשימה, ולחיצה עליה מפעילה `dupOnly`, שמציג סעיף לכל קבוצה. בדיקה: `tests/e2e/places.e2e.mjs`.
    - הסינון הוא `PlanCategoryFilter.jsx`: תיבות סימון לכמה קטגוריות (`pickedCats`, ריק = הכל) ומתג "רק חובה" (`mustOnly`). לא נשמר במכשיר, כמו קודם.
    - החלטות הבעלים: 2+ קטגוריות שנבחרו תמיד מחולקות לקבוצות; ב"הכל" החלוקה לפי `groupBy`. כותרת קטגוריה לא מתקפלת (מסתירים מהתפריט); כותרת איזור מתקפלת.
  - **צ'קליסט (8.64.0, בקשת הבעלים 2026-10-21):** כותרות הקטגוריות הן `.plan-group-head` עם `.group-progress` (הקו מתמלא לפי `--done`). בתיבת "פריטים דומים" יש מחיקה עם אישור (`handleDeleteItem(id, text)`).
    - **תזכורות:** התיבה בתחתית היא `.reminder-composer` (טקסט ושליחה, ומתחת `.reminder-owners` ו־`.chip.reminder-when`). אין גלילה הצידה, כדי שהטבעת לא תיחתך. לחלונית `height` קבוע, והרשימה `flex: 1 0 auto`.
    - **באג שתוקן:** `.field-wrap` הוא `container-type: inline-size`, ולכן עם `width: auto` אין לו רוחב. `renderTrigger` ב־`CustomDateTimePicker` מקבל `containerType: 'normal'`. כל עטיפה כזו סביב טריגר בגודל התוכן צריכה את זה.
    - בדיקות: `lists.e2e.mjs`, ו־`reminders.e2e.mjs` (טיול של שניים, בהיר וכהה).
  - **"עמודת זמן" (8.65.0, בחירת הבעלים מתוך 3 כיוונים):** מחליפה את "מרווח" (מפתח `stub` ב־`PLAN_LAYOUTS`; `comfortable` שמור במכשיר ממופה אליה). כרטיס `.plan-card.pstub` בתוך `.pstub-wrap` (הצל על העטיפה, כי ה־mask של החריצים חותך צל). הספח `.pstub-stub`: הליכה בגדול, או תחבורה כשהליכה מעל 30 דק' ותחבורה מהירה יותר; לחיצה מנווטת כמו "ניווט" בחלונית. "היום בלוז" מ־`plannedDays` (מ־`days[].activities[].placeId`).
  - **אימוג'י לקטגוריה (8.65.0):** שדה רשות `emoji` ב־`settings/categories.{cat}`, גובר על `iconKey`. כתיבה דרך `setCategoryEmoji`/`setCategoryIcon` (מוחק את השני). `lastEmoji` ב־`src/lib/emoji.js` (טהור, `tests/emoji.test.mjs`). `.cat-emoji` בכל מקום ש־`getCategoryIcon` מצייר.
  - **תאריך ושעה לכל מקום (8.66.0, בקשת הבעלים):** אותו שדה `event` (`startDate`, `startTime`; סיום רק באירועים), עכשיו בכל קטגוריה. `placeWhen(ev)` מחשב את התצוגה. מקום עם תאריך בצבע מלא בכל תצוגה: הספח (`.pstub-stub.when`), דף בקומפקטי (`.plan-when-leaf`), שורה ברשת (`.plan-when-chip`). שעה בלי תאריך לא נשמרת.
  - **מפות ב־e2e:** ב־build של emulators, `window.__e2eGmapsKey` (‏`addInitScript`) נותן מפתח מזויף, והבדיקה עונה ל־`routes.googleapis.com` ול־`places.googleapis.com` עם `ctx.route` (ראו `travel.e2e.mjs`).
  - **ווידג'ט הזמנות (8.57.0):** `BookingsWidget`, רשימה ב־`ListWidgetService` (‏`BOOKINGS`, שורה `widget_booking_item`), נתונים מ־`bookingsOf` ב־`widgetData.js` (‏`bookings` בכל טיול בתמונת המצב).
  - **רשימות בווידג'טים (8.49.0):** הלוז והתזכורות נטענים דרך `ListWidgetService`, והלחיצות עוברות דרך `WidgetActionActivity`.
    - סימון נשמר כ־`patch` בתור של `ExpenseStore`.
    - `WidgetClock` מעיר את הווידג'טים בחצות וסביב טיסות.
  - **`widgetData.js` ו־`morningAlerts.js` נשארים בלי Firebase.** הסקריפט `widget-fixtures.mjs` רץ ב־smoke של Android ב־node בלי `node_modules`. לכן קוראים את סדר התוכנית מ־`dayOrder.js`, ולא מ־`dayActivities.js` שכותב.
  - `android-smoke.sh` עונה "Wait" להודעת מערכת "isn't responding" של האמולטור (`dismiss_anr`). ב־2026-10-19 הודעה כזו של ה־launcher כיסתה את האפליקציה, ה־smoke נכשל על master ו־Release של 8.54.0 לא יצא. ב־2026-10-20 (PR #100) נכשלה הבדיקה "חזור במסך הראשון יוצא מהאפליקציה" אחרי 3 שניות קבועות. עכשיו היא בודקת כל שנייה, עד 10 שניות.
  - צילומי האמולטור (smoke + ווידג'ט) נדחפים לענף `ci-shots` בכל ריצה של Android. כך רואים אותם: `git fetch origin ci-shots && git show origin/ci-shots:widget-1-flight.png > /tmp/x.png`. ההורדה של artifacts חסומה בפרוקסי.
  - **בקשות הבעלים (2026-10-15, אחרי 8.35.0), לפני N4:** (1) ~~צ'קליסט: לחיצה פותחת, החלקה מוחקת, פריט שסומן יורד בתנועה~~ (8.36.0). (2) ~~סמל האפליקציה לא מתחלף~~ (8.37.0). בוטל ב־8.40.0: הסמל קבוע, "מפה". (3) ~~טקסטורות רקע לכל ערכת צבעים~~ (8.38.0, `.app-container::before` ב־`index.css`, נלמד מ־`ohavs/payments-2026`). ב־Payments יש גם ווידג'ט ו־`scripts/widget-shots.sh`: ללמוד משם ל־N4.
  - בכל בקשה לכתוב לבעלים אם השינוי לווב, לאפליקציה או לשניהם (ראו "ווב ואפליקציה" למטה).
  - המצב בכל הרשימות (8.36.0): לחיצה פותחת חלונית (עריכה, שיוך, מחיקה עם `SheetDelete`), עיגול מסמן, החלקה רק מוחקת, ובטלפון אין ⋯. בצ'קליסט פריט שסומן יורד לתחתית בתנועה (`useFlip`). סינון משולב ב־`ChecklistFilter.jsx`.
- הרצת e2e מקומית: `CHROMIUM_PATH=/opt/pw-browsers/chromium-1194/chrome-linux/chrome bash scripts/run-e2e.sh tests/e2e/<name>.e2e.mjs`. בלי ארגומנטים רצות כל הבדיקות של CI (הרשימה ב־`scripts/run-e2e.sh`).

## בלי אינטרנט (בקשת הבעלים, 2026-10-16)
**הכל זמין בלי אינטרנט, בווב ובאפליקציה, נשמר בטלפון ומסונכרן כשהחיבור חוזר, בלי לאבד כלום.** כלל קבוע לכל שינוי.
- בדיקה: `tests/e2e/offline.e2e.mjs`. היא מכבה את שרת האפליקציה ולא רק את הרשת, כי מצב offline של Chromium לא חל על בקשות ה־service worker. כל מסך או פעולה חדשים נכנסים אליה.
- **קליטה חלשה (8.94.1, דיווח הבעלים 2026-11-10; PR #140 מוזג ובאוויר: Deploy, CI ו־Android ירוקים, Release `v1.0.220`):** Auth בודק את החשבון מול Google בכל פתיחה (`accounts:lookup`, ורענון אסימון אחרי שעה), ו־Firestore לא קורא גם מהמטמון עד ש־Auth עונה. בלי רשת זה נכשל מיד; בקליטה חלשה זה נתקע 30 שניות לבקשה. `quickAuthStart(2000)` ב־`src/lib/quickStart.js` (מותקן ב־`firebase.js` לפני `initializeAuth`, מוסר ב־`authStateReady`) עוטף את `fetch` רק לשני המארחים של Auth ורק בזמן הפתיחה: אחרי 2 שניות בסך הכל הבקשה נכשלת כשגיאת רשת, ו־Auth משאיר את המשתמש השמור. בדיקה: שלב "a weak connection" ב־`offline.e2e.mjs` (‏`ctx.route` שלא עונה) ו־`tests/quickStart.test.mjs`.
- 8.52.1 (חלק א'):
  - פתיחה ועבודה: `initializeAuth` בלי popup resolver, ו־`auth.lastUid` למצב "חיבור איטי".
  - SW: precache כולל ttf; בלי reload בביקור ראשון; עדכון רק כשהאפליקציה ברקע ובלי טופס פתוח.
  - מזג אוויר ישן עד 7 ימים; הודעה ברענון טיסה.
  - ErrorBoundary ל־chunks; אזהרה כשאין IndexedDB.
- 8.52.2 (חלק ב'):
  - כלל: עריכה כותבת רק את מה שהשתנה מאז שהטופס נפתח, עם `changedFields` ב־`src/lib/changes.js`. לא `setDoc`/`updateDoc` של כל הפריט.
  - `offlineTrips` (‏widgetData) נשמרים בטלפון בכל הפלטפורמות.
  - מחיקה וביטול מחיקה עובדים רק עם חיבור, ו־`deleteTripFully` משתמש ב־`getDocsFromServer`.
  - קבצים נבנים עם `readFresh` (מהשרת כשאפשר, ו־`fromPhone` כשלא).
  - פרופילים מגיעים מ־onSnapshot.
  - נשאר: `globalChecklist` (רשימה אישית) עדיין נכתב כמערך שלם. סיכון רק בשני טלפונים של אותו משתמש בלי חיבור.

## סקירה כללית (2026-10-16): ממצאים פתוחים
תוקן ב־8.51.1 (#83): נתוני טיסה מומצאים, והרענון שכתב עותק ישן של הטיול.
תוקן ב־8.51.2: הסרת חבר ויציאה (`deleteField` על המפתח בלבד), מחיקה אופליין ב־`SheetDelete`, `listen` עם שגיאה ו־seed חלקי ב־`FlightTab`, נקודת מוצא ויצירת ימים בתכנון (batch אחד, בלי `await`), תאריכים בלי שעה (`src/lib/dates.js`: `localDay`/`isoDay`, אף פעם `new Date('YYYY-MM-DD')`), ו־`ilsSnapshot` בהוצאות.

**פתוח:**
- `backupTrip.js:39`: עותק מיובא שומר את כל החברים של המקור. **מכוון** (הבעלים, 2026-10-16).
- **Blaze פעיל** (אומת 2026-10-16 ב־`firebase-plan.yml`, בדיקה לקריאה בלבד, שמדפיסה גם את מיקום מסד הנתונים). ה־deploy הראשון של Functions מדליק את ה־APIs.

**קוד מת:** נוקה ב־8.51.3. נשאר בכוונה: `required` ב־`CustomDatePicker` (הקוראים מעבירים אותו).
**לא למחוק:** `release-notes.md` (‏`android.yml`), `firebase-android-setup.yml`, `scripts/android-icons.py` (היחיד שמייצר splash). `project_overview.md` מיושן (7.4.0): לעדכן.

**רעיונות (לא להעמיס):** מסמכים אופליין; רענון טיסה רק סביב מועד הטיסה. **נדחו לבינתיים (הבעלים, 2026-11-03):** מפתח AeroDataBox מאחורי Function, ורענון טיסה בשרת עם Push. עם Blaze (פעיל): מפתח AeroDataBox מאחורי Function (עכשיו הוא גלוי ב־bundle); רענון טיסה אחד בשרת עם Push על עיכוב או שינוי שער.

## ווב ואפליקציה (בקשת הבעלים, 2026-10-15)
- זה קוד אחד. אפליקציית האנדרואיד היא אותו קוד ווב בתוך Capacitor, ולכן כל שינוי ב־`src/` מעדכן את שניהם. האתר מתעדכן במיזוג, והאפליקציה מקבלת Release חדש אוטומטית (`v1.0.N`, דרך "בדוק עדכונים").
- **בכל בקשה: לכתוב לבעלים אם השינוי מיועד לווב, לאפליקציה או לשניהם, ומה מתעדכן בפועל.** למשל: Android בלבד = `android/` או `isNative`. ווב בלבד = התנהגות של דפדפן או PWA.

## כללים קריטיים — לקרוא לפני כל שינוי
האפליקציה בשימוש כמעט יומיומי בטיולים אמיתיים, של הבעלים ושל מי שהם משתפים. בטיחות הנתונים לפני מהירות.

### סוף משימה (בקשת הבעלים, 2026-10-20)
- **בכל סיום משימה:** לשמור הכל, כלומר commit, push, מיזוג ועדכון של `PROGRESS.md`, ואז להגיד לבעלים במפורש "אפשר לעשות /clear". לא רק כשהקונטקסט מתמלא.
- אם נשאר PR שממתין ל־CI, לרשום אותו כאן ולקבוע בדיקה מתוזמנת (`send_later`) שתמזג אותו אחרי ה־clear.
- **זמנים (בקשת הבעלים, 2026-10-21: לקצר רק מה שבוודאות לא פוגע):**
  - לדווח ברגע שה־Deploy של הווב הצליח (כ־2 דקות אחרי מיזוג), ולציין שגרסת האפליקציה בדרך (כ־15 דקות). את ה־Release לבדוק בהמשך, עם `send_later` אם צריך.
  - מקומית להריץ רק את בדיקות ה־e2e שקשורות לשינוי. ה־CI מריץ הכל לפני מיזוג.
  - ה־CI עצמו לא שונה. מה שקובע את הזמן ב־PR הוא smoke של אנדרואיד (כ־11 דקות, אחרי בניית APK של 3 דקות). לדלג עליו ב־PR מוריד כיסוי, ולכן הוא נשאר. פיצול בדיקות הווב (8 דקות, רצות במקביל לאנדרואיד) לא היה מקצר את הזמן הכולל.

### ענפים
- `master` = מה שחי. לפני חקירה: הריצה המוצלחת האחרונה של "Deploy to Firebase Hosting" צריכה להיות ראש `master`.
- עד 2026-10-14 הענף הראשי היה `claude/place-closure-button-qj61y5`, ו־`master` נשאר מאחור. סשן אחד ניתח קוד ישן ו"תיקן" באגים שכבר היו מתוקנים בקוד החי. הענף הזה הוצא משימוש: ה־deploy שלו מצביע על `master`, ו־push אליו לא פורס כלום.
- ענפים ישנים (`claude/place-closure-button-qj61y5`, `sweet-planck-g6kkC`, `fix-flight-date-range-d0WIv`, `zen-wozniak-rp2mrq`, `nice-gates-Qygl4`, `locations-links-ui-redesign-uazs41`) הם היסטוריה. לא למזג.

### מיזוג ופריסה
Claude ממזג ופורס בעצמו. כל שינוי נבדק בפני עצמו:
1. שינוי אחד ל־PR.
2. לפני מיזוג:
   - הבסיס הוא `master` העדכני, ואף אחד לא דחף בינתיים;
   - קוראים את ה־diff המלא (לא רק stat): שום דבר לא נדרס או מתבטל;
   - build עובר, lint לא גרוע יותר, CI ירוק.
3. אחרי מיזוג: מוודאים שה־deploy הצליח. אם נכשל, מתקנים מיד.
4. לפני כל דבר בלתי הפיך או שעולה כסף (מחיקת נתונים, מיגרציה, הקשחת חוקים, תשלום): לשאול את הבעלים.

### נתונים (Firestore, פרויקט `listify-84018`)
- **אף פעם לא בודקים מול הפרויקט האמיתי.** רק emulators, עם project ID `demo-flights`.
- **לא מחליפים מסמך קיים שלם.** משתמשים ב־`updateDoc`, ב־`setDoc(..., { merge: true })` וב־field paths. `setDoc` בלי merge רק למסמך חדש. מסמך הטיול מחזיק `members` ו־`memberIds`; בלעדיהם אף אחד לא נכנס לטיול.
- **שינויי סכימה רק מוסיפים.** שדות חדשים אופציונליים. לא משנים שם, לא מוחקים ולא משנים סוג של שדה שגרסה בשימוש (ווב, אפליקציה, APK ישן) קוראת או כותבת.
- **חוקי Firestore:**
  - PR נפרד עם בדיקות emulator.
  - על ה־PR, `rules.yml` מציג את החוקים החיים מול הקובץ; קוראים את ההבדל לפני המיזוג.
  - ב־merge הוא מריץ בדיקות, פורס ומוודא שהחי זהה לקובץ.
- **workflows:** ל־GitHub של Claude אין הרשאה להריץ workflow ידנית (403). לכן כל workflow נדרש מופעל מ־PR או מ־push, ו־`workflow_dispatch` נשאר רק לבעלים.
- **כתיבות fire-and-forget** (`.catch(...)`, בלי `await` לפני סגירת טופס), כדי שהאפליקציה תעבוד אופליין. לשמור על זה.
- **כתיבות במקביל:** לא כותבים מערך או מפה שלמים מהמצב המקומי. הכתיבה תדרוס שינוי של שותף או שינוי שנעשה אופליין. כותבים רק את מה שהשתנה:
  - פעילויות היום עוברות דרך `src/lib/dayActivities.js`: `arrayUnion` ו־`arrayRemove`, והסדר נשמר בשדה `order`. כל קורא משתמש ב־`dayActivities()`.
  - קטגוריות התכנון עוברות דרך `src/lib/categorySettings.js`, עם `merge` לשדה אחד.
  - העתקת פריטי הצ'קליסט מהרשימה הקבועה עוברת דרך `src/lib/checklistSync.js`: היא רצה רק אחרי אישור השרת, ולא נוגעת ב־`completed`.
  - בדיקות: `tests/concurrentWrites.test.mjs` ו־`tests/dayActivities.test.mjs` מריצים שני טלפונים, אחד מהם אופליין (`disableNetwork`).
  - עדיין כותבים שלם: `users/{uid}.globalChecklist` (רק של המשתמש עצמו), ו־`deletedGlobalIds`, `extraCategories` ו־`categoryOrder` ב־`checklistSync`. APK ישן שלא עודכן כותב עדיין את `activities` שלם.
- **ריפו ציבורי:** הלוגים של GitHub Actions ציבוריים. לא מדפיסים מפתחות או נתוני משתמשים, ולא משתמשים ב־`pull_request_target`.

### Android
- **מפתח החתימה:**
  - לעולם לא מחליפים אותו.
  - `applicationId` קבוע: `com.ohavs.flightsassistant`.
  - `versionCode` תמיד עולה.
  - מפתח אחר אומר שעדכון לא יותקן על הגרסה הקיימת.
- **GitHub Releases** רק לאפליקציית האנדרואיד: ה־updater קורא את `releases/latest`.
- **לא לשלוח עדכון שדורש קוד נייטיב** שאין ב־APK המותקן.

## נעשה
- [x] 2026-10-14: `master` הוחזר להיות הענף הראשי (#4–#6). הפריסה מ־`master` נבדקה ועבדה.
- [x] רשת ביטחון (#7):
  - בדיקות חוקים: 9 בדיקות, `npm run test:data`.
  - בדיקת דפדפן על build אמיתי, `npm run test:e2e`: כניסה, טיול חדש, כל הטאבים, מקום, פריט, הוצאה, מלון, רענון, שיתוף למשתמש שני.
  - הכל מול emulators. CI (`ci.yml`) על כל PR ועל כל push.
- [x] `rules.yml` (#8, #9): check על PR שנוגע בחוקים, deploy ב־merge.
- [x] באג (#10, 8.15.1):
  - קריאת טיול שלא קיים בשרת החזירה `permission-denied` במקום "לא קיים". זה קורה כשנפתח טיול לפני שנשמר (רשת איטית או אופליין), או כשמישהו מוחק טיול פתוח.
  - Firestore 10.14 קרס אחרי זה (`INTERNAL ASSERTION FAILED`), והסנכרון נעצר.
  - תוקן בחוקים (`get` מטפל במסמך חסר). נפרס ואומת שהחי זהה לקובץ.

- [x] שלב 1 (#12, 8.15.2): Firebase SDK 10.14 → 12.19, בלי שינוי קוד. בדיקת הדפדפן: 29 מתוך 30 ריצות (25 אחרונות ברצף).
- [x] `deploy.yml` (#13): אחרי כל פריסה בודק שהאתר החי מגיש בדיוק את ה־build. הקונטיינר של Claude לא מגיע לאתר (הפרוקסי חוסם), אז זה האימות.
- [x] אפליקציית Android רשומה ב־Firebase: `1:883919555591:android:1ad4ccc419e3b985b32ea2`, עם SHA-1 ו־SHA-256 של מפתח השחרור (`firebase-android-setup.yml`). `google-services.json` ב־`android/app/`.
- [x] שלב 2ב (#14): מעטפת Capacitor, כניסה נייטיב, כפתור חזור, status bar, אייקון ו־splash. ה־SW נרשם רק בווב.
- [x] שלב 4.1 (8.16.0): טוקנים בשפת Payments (צבעים, רדיוסים, צללים, כהה), Rubik מקומי, כפתור ראשי "מדבקה", ירוק כברירת מחדל. צילומים: `bash scripts/run-e2e.sh tests/e2e/screens.e2e.mjs`.
- [x] שלב 4.2 (8.16.1): סרגל ניווט צמוד בסגנון Payments עם אייקוני מדבקה (`src/ui/icons.jsx`), קפיצה ונקודה. FAB בסגנון מדבקה.
- [x] באג (8.16.2): תאריכי הטיול בעריכת פרטי הנסיעה יצאו מהבלוק וגרמו לגלילה הצידה. תוקן ב־`.row-2` (`minmax(0,1fr)`) וב־container query בבורר התאריך. `layout.e2e.mjs` ב־CI.
- [x] 8.16.3: פלטת הצבעים הוסרה (בקשת הבעלים). מתג בהיר/כהה בכותרת, נשמר במכשיר.
- [x] שלב 4.3 (8.17.0): מסך הבית, כרטיס טיול, כותרת, `.round-btn`, `--icon-ink` לכהה.
- [x] באג (8.18.1): חלוניות ארוכות נסגרו בהחלקה חזרה למעלה במקום לגלול. `useSheetDrag` בודק עכשיו כל אזור נגלל. `sheets.e2e.mjs` עם מגע אמיתי ב־CI.
- [x] 8.18.2: בתכנון, חיפוש + קטגוריה + מיון בבלוק אחד דביק (`.plan-toolbar`).
- [x] 8.18.3: מצב כהה רך יותר (רקע `#212329`, כרטיסים `#2C2E35`).
- [x] 8.18.4: `src/ui/Sheet.jsx`, חלונית אחת לכל האפליקציה. 4 חלוניות בתכנון לא נסגרו בהחלקה, תוקן. `sheets.e2e` בודק החלקה לסגירה ב־12 חלוניות.
- [x] 8.19.0 (C2): מזג אוויר ו"מידע חשוב" בכותרת הטיול, בכל הטאבים. תוכנית יישור קו: `docs/PLAN-consistency.md` (C1–C11).
- [x] 8.19.1 (C3): בתכנון, גלולת קטגוריה + כפתורים עגולים להגדרות ולחיפוש. החיפוש נפתח לשדה.
- [x] 8.19.2 (C4): חלון אישור (טקסט שקוף), חזור בבוררים, אישור הסרת חבר, מצב כהה בצ'קליסט ובשיתוף. `contrast.e2e.mjs` ב־CI.
- [x] 8.19.3: מזג האוויר עבר מהכותרת לכרטיסי הטיסה, ליד עיר היעד (בקשת הבעלים). "מידע חשוב" בכותרת עם סימן קריאה בעיגול (`CircleAlert`).
- [x] 8.20.0 (C5א): `Sheet` קיבל `dirty` (שאלה אחידה "צא בלי לשמור" ב־✕, רקע, חזור ו"ביטול"; גרירה כבויה) ו־`.sheet-footer`. כל חלוניות התכנון וטופס הטיסה עברו אליו. `sheets.e2e` בודק את השמירה מפני יציאה בשלושה טפסים.
- [x] 8.20.1 (C5ב): הזמנות, פריט מידע והוצאה עברו ל־`Sheet`. בהוצאות נוספה בדיקת שינויים; במידע ובהוצאות היא משווה למה שהטופס נפתח איתו. `sheets.e2e` בודק שישה טפסים.
- [x] 8.20.2 (C5ג): תזכורות, פריט בצ'קליסט, שיוך לחברים, שיתוף ורשימה קבועה עברו ל־`Sheet`. מעטפת ה־`Sheet` הפרטית של הצ'קליסט נמחקה. **C5 הושלם:** כל החלוניות התחתונות הן `src/ui/Sheet.jsx` (מלבד חלונות אישור ממורכזים: `ConfirmModal` ומחיקת טיול).
- [x] באג (8.20.3): "שמור" בטופס פרטי הנסיעה לא נסגר בלי רשת (`await setDoc`). עכשיו fire-and-forget. `flight.e2e` בודק שמירה אופליין.
- [x] 8.21.0 (C6א): `src/ui/ListCard.jsx`. כרטיס אחד ⋯ ופעולות בהזמנות, בהוצאות ובמידע. החלקה כקיצור דרך (`SwipeRow` מעביר עכשיו `role`/`tabIndex`). "הוצאה חדשה" מוסתר מצופים. `lists.e2e.mjs` ב־CI.
- [x] 8.21.1 (C6ב + C7): צ'קליסט ותזכורות על `ListCard`. `CheckCircle` אחד (גם בתכנון) בלי קו חוצה.
- [x] 8.22.0 (C8): שדה/תפריט/תאריך באותו מראה, ‎16px‎ בטלפון (כלל `pointer: coarse`), `.chip` ו־`Segmented` בכל הטפסים.
- [x] 8.22.1 (C9): `SectionHeader` בכל הטאבים, ⋯ לקטגוריה בצ'קליסט (במקום לחיצה ארוכה), `EmptyState` בתזכורות ובצ'קליסט הקבוע. `ActionsMenu` משותף.
- [x] שלב 2ג (8.23.0):
  - `android.yml`: APK חתום, בדיקת חתימה מול `CERT_SHA256` ואמולטור. Release במיזוג ל־master, רק כשמשהו באפליקציה השתנה.
  - "בדוק עדכונים": `ApkUpdaterPlugin`, `src/lib/updater.js`, `AppSettingsSheet` על `Sheet`.
  - באנר עדכון במסך הבית.
- [x] 8.23.1: תיקון הכניסה באנדרואיד ואייקון משלה.
  - הכניסה נתקעה על "מתחבר...". הסיבה: `nativeAuth()` החזיר Promise של תוסף Capacitor. התוסף הוא proxy שעונה גם ל־`then`, ולכן ההמתנה לא נגמרת.
  - **כלל: אסור להחזיר תוסף Capacitor מ־Promise או מפונקציית async.** מחזירים את המודול וקוראים לתוסף ממנו.
  - `android-smoke.sh` לוחץ "התחבר עם Google" ודורש חלונית של Google או הודעת שגיאה.
  - כפתור Google בצבעי Google (`.google-btn`), עם הודעת שגיאה במסך. באנר עדכון גם במסך הכניסה.
  - אייקון: מטוס כהה על `#22A45D` (`scripts/android-icon.py`). ה־PWA נשאר כחול־כהה.
- [x] 8.23.2 (C10): ✕ אחד לכל תפקיד (`.btn-close` לחלוניות, `.btn-x` בתוך טפסים), `Notice` להודעות, אייקונים במקום אימוג'י בכרום, `Pencil` ב־`icon-btn accent`, `round-btn on` לאישור בתוך שורה, `--brand-fg` על ירוק, `Skeleton` בטיסה. בדיקה ב־`lists.e2e`.
- [x] 8.23.3 (C10ב): + לפי תפקיד: FAB, + בכותרת קבוצה, `.chip.add` בתוך טופס, `round-btn on` להוספה מהירה ליד שדה.
- [x] 8.23.4 (C11): צבעים קשיחים → טוקנים. `.star-must`. `.btn-primary.danger` עם טקסט כהה במצב כהה (היה 2.8).
- [x] 8.24.0 (C12): בטלפון אין ⋯ (רק עכבר וקורא מסך). לחיצה = פתיחה או סימון, והחלקה = מה שהלחיצה לא עושה. "שיוך לחברים" עבר להחלקה. אין + בכותרות צ'קליסט ומידע: "+ פריט" בסוף קבוצה פתוחה.
- [x] 8.25.0: צ'קליסט: `ChecklistFilter.jsx`, שורה אחת עם סינון משולב (קטגוריה + חבר) ו־X/Y נארזו עם טבעת. `.filter-menu*`, `.list-toolbar`, `.list-progress`.
- [x] 8.26.0 (N1): התראות טיסה מקומיות, 24 שעות ו־3 שעות לפני. `src/lib/flightAlerts.js` (נבדק בבדיקות יחידה) ו־`src/lib/native/notify.js`. מתגים בהגדרות. לחיצה פותחת את הטאב של הטיסה.
- [x] 8.27.0 (N2): `remindAt` בתזכורת (chip ובוחר תאריך ושעה). `App` מאזין לתזכורות של כל הטיולים ומתזמן התראות רק לבעלים. `src/lib/reminderAlerts.js` עם בדיקות.
- [x] 8.28.0: ההגדרות זמינות גם באתר, וגלגל השיניים מופיע גם בכותרת הטיול.
  - ייצוא (PDF, Word, Excel) וגיבוי/ייבוא עברו לשם.
  - באפליקציה קבצים נפתחים בחלון השיתוף (`AppToolsPlugin.shareFile`), כי WebView לא מוריד blob. `settings.e2e.mjs` ב־CI.
  - **כלל: כל קובץ שהאפליקציה יוצרת עובר דרך `saveFile`.**
- [x] 8.29.0: הרשאות בהגדרות (אנדרואיד).
- [x] #59: חוקים. `deleteAt` רק לבעלים, ו־`users/{uid}/private` רק למשתמש עצמו. 11 בדיקות חוקים.
- [x] 8.31.0: מחיקת טיול בטוחה.
  - קוד מחיקה אישי (hash, `src/lib/deleteCode.js`), מוגדר במחיקה הראשונה או בהגדרות.
  - `deleteAt` בעוד 24 שעות, עם "בטל מחיקה" בכרטיס ובכותרת. כשהזמן מגיע, האפליקציה של הבעלים מוחקת את הטיול.
  - נבדק ב־`delete.e2e.mjs`.
  - "שכחתי את הקוד": התחברות מחדש עם Google ואז קוד חדש (8.76.0).
- [x] 8.33.0: PDF בשפה של האפליקציה (`docs/PLAN-pdf.md`).
  - Rubik בשלושה משקלים (`scripts/pdf-fonts.py`), שער עם תוכן עניינים, ועזרי ציור (`chapter`, `table`, `box`, `pill`, `link`, `checkCircle`).
  - טקסט בלי עברית נכתב LTR.
  - נבדק ב־`pdf.e2e.mjs`.
  - Word ו־Excel לא השתנו.
- [x] 8.32.0: הגדרות ← "מראה".
  - בהיר, כהה או לפי הטלפון, ו־4 ערכות מלאות (`[data-palette]` ב־`index.css`, `src/lib/theme.js`).
  - נבדק ב־`themes.e2e.mjs`: ניגודיות בכל ערכה ובכל מצב, שמירה אחרי טעינה מחדש, והמתג בכותרת.
- [x] 8.35.0: חמישה סמלים לאפליקציה וערכת "שקיעה" (`coral`).
- [x] 8.40.0: **החלפת הסמל בוטלה** (בקשת הבעלים: גם ב־Payments היא לא עבדה בטלפון). הסמל קבוע: "מפה".
  - הכניסה במשגר היא `AppActivity` עצמה. זה רכיב שהמצב שלו לא שונה אף פעם בזמן ריצה, ולכן לאף טלפון לא יחסר סמל, גם אם ניסו להחליף בעבר.
  - `.MainActivity` נשאר alias בלי LAUNCHER, כדי שכוונות ישנות (התראה מתוזמנת) ימשיכו לפתוח את האפליקציה. **כלל: לא להחזיר אליו LAUNCHER**, אחרת יופיעו שני סמלים.
  - הקיצור הישן במסך הבית עשוי להיעלם בעדכון. במקרה כזה מוסיפים את הסמל מחדש פעם אחת.
  - `scripts/app-icons.mjs`: `APP_ICON = 'map'` נכתב לשמות `ic_launcher*`. `--preview` עדיין מצייר את כל החמישה.
  - ערכות הצבעים והטקסטורות נשארו.
- [x] 8.42.0: "קוד מחיקה" בהגדרות רק למי שיש לו טיול בבעלותו, ולא בתוך טיול של מישהו אחר (`AppSettingsSheet`, נבדק ב־`smoke.e2e`).
- [x] 8.41.0: בבורר הערכות ב"מראה" מופיעים חמשת הסמלים (`public/app-icons/`), עם שם הסמל כשם הערכה. לחיצה מחליפה רק צבעים ורקע. סמל "מפה" גם באתר: favicon, PWA (רגיל ו־maskable) ו־apple-touch-icon, כולם מ־`scripts/app-icons.mjs`.
- [x] 8.34.0 (N3): סיכום בוקר באפליקציה.
  - `src/lib/morningAlerts.js` (בדיקות יחידה): ימי הטיול מטיסה לטיסה, יום בתכנון לפי תאריך או לפי סדר, פעילות ראשונה לפי שעה, תחזית מ־`loadWeather()`.
  - `App` מאזין ל־`days` רק בטיולים עם יום בשבוע הקרוב ומתזמן 7 ימים קדימה. השעה ב־`notify.morningTime` (לא בתוך המתגים).
- [x] 8.30.0: הגדרות מקופלות עם מצב שנשמר. "מידע חשוב" עבר לכרטיס בטאב טיסה ומלון (`InfoCard`), ועריכת הכל עברה ל־FAB של הטאב. `flight.e2e` ו־`settings.e2e` בודקים את זה.

## הבא
לפי `docs/PLAN.md`:
- [x] שלב 2: מעטפת אנדרואיד, Release ראשון ו"בדוק עדכונים".
- [x] שלב 3: התראות מקומיות (תזכורות, טיסות): N1, N2.
- [x] שלב 4: עיצוב מחדש בשפה של Payments-2026 (ווב ואפליקציה), כולל יישור הקו (C1–C11). נשאר רק פריט קטן מ־C8 (למטה).
- [x] שלב 5: push (FCM ו־Functions): N5, 8.52.0.

- [x] ערכות צבע מוכנות מראש שמשנות את כל האפליקציה (8.32.0).
- [x] טאב תכנון: `docs/PLAN-planning.md` (P0–P8). נעשו P0 (התוכנית ו־`planning.e2e.mjs`, 23 מצבים בבהיר ובכהה, רץ ב־CI) P1 (8.16.4, עריכה בלי שאלה מיותרת) P2 (8.17.1: מתג, שדות, מצבים ריקים) ו־P3 (8.17.2: כרטיסי מקום, תגיות, רשת, כותרות קיבוץ, צבעי קטגוריות). `src/ui/kit.jsx`: `Pill`, `CategoryDisc`. P4 (8.17.3): סרגל, "מיון ותצוגה" כגיליון. P5א (8.17.4): גיליון פרטי מקום. P5ב (8.17.5): טופס מקום, הגדרות קטגוריות. P6 (8.17.6): לוח זמנים, ⋯ לכל פעילות. P7 (8.17.7): פרטי פעילות כגיליון עם פעולות, טופס פעילות. P8 (8.17.8): מזג אוויר שעתי כגיליון, ומדידת ביצועים (`perf.e2e.mjs`). **טאב התכנון הושלם.**
- [x] טאב טיסה ומלון (8.18.0, בקשת הבעלים): ממיר המטבעות הוסר כולו. "מידע חשוב" ומזג האוויר בשורה של שני אריחים, וכל אחד פותח גיליון. `flight.e2e.mjs` ב־CI. כרטיסי הטיסה והמלון עוד בעיצוב הישן.
- [x] **יישור קו בין הטאבים (בקשת הבעלים, עדיפות עליונה):** `docs/PLAN-consistency.md`, PRים C1–C11. הסקירה המלאה של מה שונה בכל טאב נמצאת בטבלה שם.
  - נעשו C1 (8.18.4, `Sheet`), C2 (8.19.0, כותרת), C3 (8.19.1, סרגל תכנון) ו־C4 (8.19.2, באגים).
  - החלטות הבעלים בדרך:
    - מזג אוויר: בכרטיס הטיסה ליד עיר היעד, לא בכותרת.
    - מידע חשוב: ~~כפתור בכותרת, בכל הטאבים~~. מ־8.30.0 (בקשת הבעלים): כרטיס בטאב טיסה ומלון, מתחת למלון. לא בכותרת.
    - עריכת כל פרטי הנסיעה: FAB "עריכת פרטים" בטאב טיסה ומלון (8.30.0), לא בכותרת. בכותרת הטיול רק הגדרות ומתג בהיר/כהה.
    - הגדרות: כל קבוצה מקופלת לכותרת (`SettingsGroup`), המצב נשמר ב־`localStorage.settingsOpen`.
    - בתכנון: גלולת קטגוריה ושני כפתורים עגולים לבנים (הגדרות, חיפוש).
    - מצב כהה: אפור פחם (`#212329`).
  - C10, C10ב ו־C11 נעשו (8.23.2–8.23.4). יישור הקו הושלם.
  - ~~נשאר מ־C8~~: המטבע והמקום בהוצאה הם חלוניות עם חיפוש (8.74.0), ו־`CustomDropdown` עם חיפוש ברשימה ארוכה (8.76.0). C8 הושלם.
  - **שורת הסטטוס (8.60.1):** `--safe-top` (‏`env(safe-area-inset-top)`) הוא ה־padding של `.app-container`, ו־`.app-header::before` צובע אותו בצבע הפס. בדיקה: `flight.e2e` מגדיר `--safe-top: 30px`.
  - **שורה דביקה (8.55.2):** `top: 0` נעצר בתוך ה־padding של מי שגולל, ומעליו נשאר פס שהתוכן נראה דרכו. כותרת גיליון (`.modal-header`) יוצאת לקצוות במרווחים שליליים, עם `top: calc(-1 * var(--sheet-pad-t))`. בשורה בלי רקע (הסרגל בתכנון) זה לא משנה, ושם לכל כפתור צבע משלו (בקשת הבעלים).
  - `ListCard`: `lead` (למשל עיגול בוצע), `icon` (`CategoryDisc`), `title`, `meta`, `tags`, `onOpen`, `actions` [{key,label,Icon,run,danger,swipe}], `muted`. ה־children מוצגים מתחת לכותרת.
  - `CardShell` (ב־`ListCard.jsx`, 8.54.0): הכרטיס בלי הפריסה (לחיצה פותחת, החלקה מוחקת, מחלקה `list-card`). משמש כרטיס שמצויר אחרת, ומצייר בעצמו את ה־⋯ (`ActionsMenu` עם `list-card-more`). כך בנוי כרטיס ההזמנה ב־`BookingsTab.jsx`: פס בצבע הסוג (`--t`), דף לוח שנה, וקו מחורר עם חריצים (mask) מעל מספר האישור והכפתורים.
  - טופס חדש בחלונית: `<Sheet title onClose dirty={formDirty()}>{({ close, cancel }) => <form>… <div className="sheet-footer"><button type="submit" className="btn-primary">שמור</button><button type="button" onClick={cancel} className="btn-secondary">ביטול</button></div></form>}</Sheet>`. `dirty` משווה למה שהטופס נפתח איתו. בבדיקות, כפתור השמירה: `.sheet-footer button[type="submit"]`.

## החלטות
- אנדרואיד עם Capacitor. הפצה ב־GitHub Releases עם עדכון מתוך האפליקציה ("בדוק עדכונים" בהגדרות). בלי Play.
- **התשתית נלקחת מ־`ohavs/Payments-2026`** (אותו בעלים, אותה גישה, כבר עובד): Capacitor 8, כניסת Google נייטיב, updater, `android.yml`, תזכורות מקומיות, בדיקות e2e. לא כותבים אותה מחדש.
- **קריאת Payments-2026:** `git clone --depth 1 https://github.com/ohavs/payments-2026 /home/user/ohavs/payments-2026` (ציבורי). הבעלים אישר להעתיק ממנו עיצוב, אנימציות ותשתית.
- **עיצוב: שפת העיצוב של Payments-2026, לווב ולאפליקציה, מאותו קוד.**
  - המקור: `docs/PLAN.md` סעיף 5, `src/styles.css`, `src/ui/`, פונט Rubik.
  - נשארים אותה פונקציונליות ואותו מיקום של הדברים; משתנים העיצוב, הפונט והאנימציות.
- פיצ'רים נייטיב (התראות וכו') רק באפליקציה, לפי בדיקת platform. לא כל עדכון עובר לווב.
- גרסאות: הווב ממשיך את 8.x ב־`changelog.md`. לאפליקציה גרסה משלה מ־1.0.0. רשומות מסומנות `[web]`, `[app]` או `[both]` מה־Release הראשון.

## סיכונים ידועים (לא תוקנו)
- טאב תכנון עם 200 מקומות (מעבד איטי פי 4): פתיחה כ־2.3 שניות, מעבר לרשת כ־1.3 שניות. אפשר לשפר עם memo לכרטיסים וחישובי מרחק מראש. למדוד עם `tests/e2e/perf.e2e.mjs`.
- כל משתמש מחובר יכול לקרוא כל פרופיל ב־`users` (מייל, `tripIds`, צ'קליסט). זה נדרש כדי לשתף לפי מייל. לשקול אוסף lookup נפרד.
- בדיקת הדפדפן נכשלה פעם אחת מתוך 30 (Firebase 12): ב־"add a place" כפתור "יעד חדש" לא הופיע תוך 15 שניות. אולי `PlanningTab` נשאר ב־Skeleton כי `loading` לא ירד. לא שוחזר ב־25 ריצות נוספות, ולא ידוע אם זה קרה גם ב־10.14. אם יחזור: לשמור את `.e2e/fail-*.png` ולבדוק את ה־listener של `planning`.
- אותו דפוס שוב (2026-10-21, PR #107, שינוי ב־PROGRESS בלבד): ב־smoke, "add a checklist item", הספירה "/22" הופיעה, אבל כפתור "פריט חדש" (`Fab`) לא נמצא ב־DOM תוך 15 שניות. אותו קוד עבר ב־#106, ב־master ופעמיים מקומית. המשותף לשני המקרים: `Fab` שלא מופיע. צילום הכישלון לא נשמר כי `upload-artifact` דילג על התיקייה הנסתרת `.e2e`; תוקן (`include-hidden-files`), ולכן בפעם הבאה יש `e2e-output` עם `fail-*.png`.
- smoke של אנדרואיד ב־master אחרי #113 (2026-10-21) נכשל: "back on the first screen did not leave the app", אף שאותו קוד עבר ב־PR, ולכן ה־Release של 8.71.1 דולג. כנראה לחיצת ה־back הגיעה לחלון אחר (הגיליון של Google שעוד נסגר, או דיאלוג מערכת). עכשיו `android-smoke.sh` מחכה שהחלון של האפליקציה יקבל פוקוס לפני הלחיצה, ואם הבדיקה נכשלת הוא מדפיס את הפוקוס ושומר צילום מסך.
- `PlanningTab` הוספת נקודת מוצא (`await updateDoc` לפני סגירת הטופס הקטן): אופליין הטופס נשאר פתוח עד שיש רשת. שולי.
- lint: 87 שגיאות ישנות. לא חוסם CI; לא להוסיף חדשות.

## חתימת Android
- keystore: PKCS12, alias `flights-assistant`.
- **המפתח הוחלף ב־2026-10-14 (ערב).** המפתח הראשון אבד: הקבצים לא נשמרו אצל הבעלים, והשיחות נמחקו. אף APK לא נחתם בו, כך שההחלפה בטוחה.
  - המפתח החדש נשלח לבעלים: `.p12`, base64 וסיסמה.
  - הבעלים שם אותו ב־GitHub Secrets והוסיף את טביעות האצבע ל־Firebase בעצמו.
  - **מעכשיו אסור להחליף אותו.** עדכון של APK חתום במפתח אחר לא יותקן.
- SHA1: `B5:4A:9B:1B:5D:50:5E:78:83:24:6F:EE:D0:01:88:30:3F:E8:50:4B`
- SHA256: `09:EF:FD:90:FE:15:E4:57:B4:A5:54:CE:1A:D3:AE:FC:6D:18:E1:A7:40:A1:AA:DE:65:6D:E0:91:91:9C:DC:D3`
- הטביעות של המפתח הישן (`BC:EF…`, `A6:F4…`) עדיין רשומות ב־Firebase, בלי נזק. אפשר למחוק.
- `firebase-android-setup.yml` עדיין מכיל את הטביעות הישנות. העדכון שלו נחסם בבדיקת הבטיחות של הסשן, כי push של הקובץ כותב ל־Firebase. הוא רץ רק כשהקובץ משתנה, אז זה לא מזיק.

## סודות (שמות בלבד)
- `VITE_GOOGLE_MAPS_KEY`, `VITE_AERODATABOX_KEY`, `FIREBASE_TOKEN`: קיימים (build, Hosting ו־rules).
- `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`: הוגדרו ב־2026-10-14 (המפתח החדש).
- מפתח Maps: אם יש לו הגבלת אתרים, צריך להוסיף `https://localhost/*`, המקור של האפליקציה. לא נבדק.

---

## פרטים טכניים

### Build & Deploy
Merge ל־`master` מפעיל את `deploy.yml`, שעושה:
1. בודק שהסודות `VITE_GOOGLE_MAPS_KEY`, `VITE_AERODATABOX_KEY` ו־`FIREBASE_TOKEN` מוגדרים.
2. בונה מחדש את commit `80f12ed` ובודק שהוא משחזר את ה־service worker החי. זה מוכיח שהמפתחות נכונים, ואם לא, הוא עוצר לפני פריסה.
3. בונה, בודק ששני המפתחות נכנסו ל־bundle, ופורס Hosting.

גיבוי ידני, ממכונה עם המפתחות:
```bash
npm run build
# Deploy token stored in ~/.claude/CLAUDE.md (global memory)
npx firebase-tools@latest deploy --only hosting --token "<see ~/.claude/CLAUDE.md>"
```

### Environment Variables (`.env.local`)
`.env.local` הוא gitignored, אז clone חדש בא בלי המפתחות. Vite מטמיע אותם בזמן build, ו־build בלעדיהם שולח אפליקציה שהפיצ'רים האלה כבויים בה, בשקט.
```
VITE_AERODATABOX_KEY=<RapidAPI key for aerodatabox.p.rapidapi.com — ask user>
VITE_GOOGLE_MAPS_KEY=<Google Cloud "Listify" project API key — ask user>
```
- **`VITE_AERODATABOX_KEY`:** נתוני טיסות חיים (`services/flightApi.js`).
- **`VITE_GOOGLE_MAPS_KEY`:** כל מה שקשור למרחקים (`services/distanceApi.js`).
  - הכל תלוי ב־`hasGmapsKey()`. בלי המפתח נעלמים כפתור "חשב ושמור מרחקים", זמני הנסיעה האוטומטיים וקיבוץ ה"איזור".
  - מרחקים שכבר נשמרו עדיין *מוצגים*, ולכן קל לפספס שהמפתח חסר.
  - דורש **Routes API** ו־**Places API (New)** בפרויקט Google Cloud.

לבדוק מפתח Maps לפני פריסה:
```bash
curl -X POST "https://routes.googleapis.com/directions/v2:computeRoutes" \
  -H "Content-Type: application/json" -H "X-Goog-Api-Key: $VITE_GOOGLE_MAPS_KEY" \
  -H "X-Goog-FieldMask: routes.duration" \
  -d '{"origin":{"location":{"latLng":{"latitude":47.4979,"longitude":19.0402}}},"destination":{"location":{"latLng":{"latitude":47.5010,"longitude":19.0600}}},"travelMode":"WALK"}'
```
אחרי build, לוודא שהמפתחות באמת נכנסו: `grep -c "$VITE_GOOGLE_MAPS_KEY" dist/assets/*.js`

### Stack
- React 19 + Vite PWA, עברית RTL, Firestore (`listify-84018`), Hosting: https://listify-84018.web.app
- מודל הנתונים: `project_overview.md`, סעיף "Firestore Data Model"
- npm צריך `--legacy-peer-deps`, כי `lucide-react@0.378` לא מכיר ב־React 19 כ־peer

### Key Patterns
- `useTrip()`: מספק `currentUid`, `canEdit`, `isOwner`, `memberProfiles`
- `useConfirm()`: דיאלוג אישור אסינכרוני
- DnD: `@dnd-kit/core` + `@dnd-kit/sortable`
- סדר הקטגוריות נשמר ב־Firestore: `trips/{tripId}/settings/checklistSync.categoryOrder` ו־`infoSync.categoryOrder`

### בדיקות
הכל מול emulators (`demo-flights`).
- `npm run test:data`: בדיקות חוקים (`tests/*.test.mjs`). צריך Java 11+.
- `npm run test:e2e`:
  - בונה במצב emulators (`VITE_USE_FIREBASE_EMULATORS=true`) ומריץ את `smoke.e2e.mjs`, `layout.e2e.mjs` (בלי גלילה הצידה ב־360/390/412px) ו־`planning.e2e.mjs` (כל זרימות טאב התכנון, עם צילומים ב־`.e2e/planning/`) ו־`flight.e2e.mjs` (שורת המידע ומזג האוויר, בלי ממיר).
  - בקונטיינר הענן של Claude, להוסיף לפני הפקודה `CHROMIUM_PATH=/opt/pw-browsers/chromium`.
  - צילומי המסך נשמרים ב־`.e2e/`.
- הדפדפן בבדיקות חוסם service workers: בביקור ראשון ה־PWA נטען מחדש וקוטע את הבדיקה באמצע.
