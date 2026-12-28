// O HTML descreve ações e argumentos. Somente este conjunto de funções pode ser chamado.
function dispatchAction(event){
 const key=event.type;
 const el=event.target.closest?.('[data-'+key+']');
 if(!el||el.disabled)return;
 const [action,a,b]=el.dataset[key].split(' ');
 switch(action){
  case 'workshop': workshops.open();break
  case 'studio': visualLabs.editor(null,a==='prints'?'prints':a==='ai');break
  case 'newWorkshop': workshops.editor();break
  case 'saveLanguages': saveLanguages();break
  case 'achievement': achievements.action(a,b);break
  case 'about': about();break
  case 'addDocument': beginDocument(true);break
  case 'addOption': addOption();break
  case 'advance': advance();break
  case 'auditView': auditView();break
  case 'backup': backup();break
  case 'bankForm': bankForm();break
  case 'beginDocument': beginDocument();break
  case 'browsePack': $('packFile').click();break
  case 'browseRows': $('rowFile').click();break
  case 'cancelDoc': cancelDoc();break
  case 'caseIntro': caseIntro();break
  case 'catalog': catalog();break
  case 'changeProvider': changeProvider();break
  case 'fillBlank': fillBlank(+a,el.value);break
  case 'placeStep': placeStep(+a);break
  case 'removeStep': session.answers[+a]=[];refreshSequence();break
  case 'areaPick': areaPick(+a);break
  case 'zoomArea': document.querySelector('.rnCanvas').classList.toggle('zoom');break
  case 'checkAnswer': checkAnswer(+a,+b,el.checked);break
  case 'checkDocNo': checkDoc(false);break
  case 'checkDocYes': checkDoc(true);break
  case 'checkLab': checkLab();break
  case 'chooseCourse': chooseCourse(el.value);break
  case 'chooseEditedCourse': chooseCourse(editing.id);break
  case 'chooseTheme': setTheme(el.dataset.themeChoice);break
  case 'clearPersonal': clearPersonal();break
  case 'closeDialog': $('popup').close();break
  case 'compareRound': compareRound();break
  case 'confirmAnswer': confirmPick(false);break
  case 'confirmDoubt': confirmPick(true);break
  case 'confirmImport': confirmImport();break
  case 'confirmRemoval': confirmRemoval(a===undefined?undefined:+a);break
  case 'convertDocument': convertDocument();break
  case 'countDrafts': countDrafts();break
  case 'csvTemplate': saveDownload("Modelo-RocketNeuro.csv","\uFEFF"+csvTemplate,"text/csv");break
  case 'deleteExercise': deleteExercise(+a);break
  case 'docBack': docBack();break
  case 'docCount': docCount();break
  case 'drawReviewPlan': drawReviewPlan();break
  case 'editBank': bankForm(editing.id);break
  case 'editDraft': editDraft();break
  case 'editorList': editorList(a===undefined?undefined:+a);break
  case 'exportBank': exportBank(a);break
  case 'exportDb': exportDb();break
  case 'exportEditedBank': exportBank(editing.id);break
  case 'exportExercises': exportExercises();break
  case 'extractDocument': extractDocument();break
  case 'finishAndReport': $('popup').close();finishCase();labReport();break
  case 'generateLab': generateLab();break
  case 'generateReviewTrail': generateReviewTrail();break
  case 'go': go(a);break
  case 'helpHints': helpHints();break
  case 'openRoute': rocket.atlasUI.openRoute(+a,+b);break
  case 'appMenu': rocket.menu();break
  case 'library': rocket.menu(true);break
  case 'menuAction': rocket.menuAction(a);break
  case 'searchAtlas': rocket.atlasUI.suggestions(true);break
  case 'atlasStars': rocket.atlasUI.suggestions(false);break
  case 'returnPlanet': rocket.atlas();break
  case 'homeLink': go('atlas');event.preventDefault();break
  case 'importDb': importDb(el);break
  case 'labBasis': labBasis();break
  case 'labBuilder': labBuilder(a===undefined?undefined:+a);break
  case 'labChanged': labChanged(el);break
  case 'labFromQuestion': $('popup').close();courseFromQuestion();break
  case 'labMaterial': labMaterial();break
  case 'labProviderChange': labProviderChange();break
  case 'labs': labs();break
  case 'leave': leave();break
  case 'manage': manage();break
  case 'openEditor': openEditor(a);break
  case 'openLab': openLab(+a,b===undefined?undefined:+b);break
  case 'openMatch': $('popup').close();session=null;openLab(+a);break
  case 'personalTrail': personalTrail();break
  case 'pickExam': pickExam(+a);break
  case 'planPreview': planPreview();break
  case 'planReview': planReview();break
  case 'practicePrompt': practicePrompt();break
  case 'prepareCase': prepareCase();break
  case 'previewFile': previewFile(el);break
  case 'previewRows': previewFile(el,true);break
  case 'questionForm': questionForm(a===undefined?undefined:+a);break
  case 'quick': quick();break
  case 'readHints': readHints();break
  case 'recordHit': record(true,false);break
  case 'recordMiss': record(false,true);break
  case 'refresh': refresh();break
  case 'requestSubmit': requestSubmit();break
  case 'resetLab': resetLab(+a);break
  case 'restartDocument': beginDocument(!!docFlow.bank);break
  case 'restartLab': restartLab(+a);break
  case 'revealLab': revealLab();break
  case 'review': review();break
  case 'reviewDocument': planReview(docFlow.roundItems);break
  case 'reviewSession': planReview(session.redo);break
  case 'rocket.atlas': rocket.atlas(+a);break
  case 'rocket.favorites': rocket.favorites();break
  case 'rocket.focus': rocket.focus();break
  case 'rocket.jump': rocket.jump(+a);break
  case 'rocket.pause': rocket.pause();break
  case 'rocket.practice': rocket.practice();break
  case 'rocket.resume': rocket.resume();break
  case 'rocket.reviewNow': rocket.reviewNow();break
  case 'rocket.select': rocket.select(+a);break
  case 'rocket.showDay': rocket.showDay(+a);break
  case 'rocket.topicList': rocket.topicList();break
  case 'runAgain': run(session.redo,session.mode);break
  case 'runChecked': run(cert.qs.filter(q=>q.checked));break
  case 'runDiscussion': run(cert.qs.filter(q=>q.bank==='E'&&q.amb));break
  case 'runDue': run(cert.scored.filter(due));break
  case 'runFavorites': run(cert.qs.filter(pin));break
  case 'runList': run(viewList.slice());break
  case 'runPending': run(pendingQuestions(),'quiz');break
  case 'atlasOpen': $('popup').close();session=null;cert=exams[+a];rocket.atlas();break
  case 'runQuestion': $('popup').close();run([cert.qs[+a]]);break
  case 'sim': simulado.action(a,b,el);break
  case 'runSelected': if($('mode').value==='mock')simulado.launch(true);else run(scoped(viewList,+$('size').value),$('mode').value);break
  case 'runTrail': run(trailQuestions(),'quiz');break
  case 'runSeries': run(cert.qs.filter(q=>q.series===viewList[+a].series),'quiz');break
  case 'runVisible': run([viewList[+a]]);break
  case 'runWeak': run(cert.scored.filter(weak));break
  case 'saveExercise': saveExercise();break
  case 'saveQuestionsDoc': saveQuestionsDoc();break
  case 'saveReviewDrafts': saveReviewDrafts();break
  case 'selectDoc': selectDoc(el.files[0]);break
  case 'selectText': el.select();break
  case 'setup': setup();break
  case 'show.atlas': $('popup').close();rocket.atlas(+a);break
  case 'show.repeatDay': $('popup').close();rocket.repeatDay(+a);break
  case 'showLabAI': showLabAI();break
  case 'showOptions': showOptions();break
  case 'stopTrailGeneration': stopTrailGeneration();break
  case 'study': study();break
  case 'studyBank': studyBank(a);break
  case 'toggleDocAI': toggleDocAI();break
  case 'toggleMark': toggleMark();break
  case 'toggleMenu': el.setAttribute('aria-expanded',$('nav').classList.toggle('unfold'));break
  case 'toggleTheme': setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');break
  case 'trailProviderChange': trailProviderChange();break
  case 'trainDay': trainDay(+a);break
 }
}
for(const type of ['click','change','input'])document.addEventListener(type,dispatchAction);

document.addEventListener('keydown',event=>{
 if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'&&!$('popup').open){
  event.preventDefault()
  rocket.atlasUI.suggestions(true)
 }
})
