/**
 * KMMC ERP Apps Script API — Admin / Employee / Client
 * Required Script Properties:
 * KMMC_DATABASE_SPREADSHEET_ID, KMMC_ADMIN_PASSWORD (bootstrap only),
 * optional KMMC_ADMIN_USERNAME, KMMC_DOCUMENTS_FOLDER_ID, KMMC_EMPLOYEE_FOLDER_ID.
 * Run setupKmmcBackend(), then setupKmmcAdminFromProperties().
 */
const KMMC = {
  VERSION:'1.2.0', DB_PROP:'KMMC_DATABASE_SPREADSHEET_ID', SECRET_PROP:'KMMC_SESSION_SECRET',
  SESSION_HOURS:12, MAX_PAGE:200,
  M:{
    users:{s:'DB_USERS',h:['id','username','passwordHash','salt','role','name','email','phone','clientId','employeeId','status','mustChangePassword','createdAt','updatedAt','lastLoginAt'],r:['ADMIN']},
    clients:{s:'DB_CLIENTS',h:['id','clientCode','name','pan','email','phone','gstin','address','city','state','pincode','majorHeads','otherWork','referenceName','assignedEmployeeId','openingBalance','status','portalUsername','notes','driveFolderId','driveFolderUrl','createdAt','updatedAt'],r:['ADMIN','EMPLOYEE']},
    employees:{s:'DB_EMPLOYEES',h:['id','employeeCode','name','email','phone','alternatePhone','dob','gender','maritalStatus','bloodGroup','address','city','state','pincode','emergencyContactName','emergencyContactPhone','education','educationInstitution','educationYear','department','designation','joiningDate','employmentType','reportingTo','pan','aadhaarLast4','bankName','bankAccountLast4','ifsc','salary','profilePhotoFileId','resumeFileId','resumeUrl','status','notes','createdAt','updatedAt','approvalStatus','approvalNote','approvedAt','approvedBy'],r:['ADMIN']},


    tasks:{s:'DB_TASKS',h:['id','jobNumber','title','description','clientId','employeeId','priority','status','startDate','dueDate','completedAt','verificationStatus','submittedForVerificationAt','verifiedAt','verifiedBy','verificationNote','cancellationStatus','cancellationRequestedAt','cancellationRequestedBy','cancellationReason','cancellationReviewNote','cancellationReviewedAt','cancellationReviewedBy','createdBy','createdAt','updatedAt'],r:['ADMIN','EMPLOYEE','CLIENT']},
    time:{s:'DB_TIME_LOGS',h:['id','employeeId','taskId','clientId','workDate','entryType','jobNumber','startTime','endTime','minutes','seconds','description','calls','source','isManual','status','publicationStatus','revisionGroupId','revisionScope','workdoneInTime','workdoneOutTime','revisionWorkdoneInTime','revisionWorkdoneOutTime','revisionAttendanceCheckIn','revisionAttendanceCheckOut','logTime','createdAt','updatedAt'],r:['ADMIN','EMPLOYEE']},
    workdone:{s:'DB_WORKDONE',h:['id','employeeId','workDate','jobNumber','taskId','clientId','summary','minutes','createdAt','updatedAt'],r:['ADMIN','EMPLOYEE']},
    attendance:{s:'DB_ATTENDANCE',h:['id','employeeId','workDate','checkIn','checkOut','minutes','status','note','createdAt','updatedAt'],r:['ADMIN','EMPLOYEE']},
    leave:{s:'DB_LEAVE',h:['id','employeeId','fromDate','toDate','leaveType','reason','status','approvedBy','createdAt','updatedAt'],r:['ADMIN','EMPLOYEE']},
    documents:{s:'DB_DOCUMENTS',h:['id','clientId','employeeId','taskId','invoiceId','name','mimeType','driveFileId','driveUrl','downloadUrl','folderUrl','pan','majorHead','year','month','category','visibility','uploadedBy','createdAt'],r:['ADMIN','EMPLOYEE','CLIENT']},
    invoices:{s:'DB_INVOICES',h:['id','invoiceNo','clientId','invoiceDate','dueDate','description','subtotal','taxAmount','discount','totalAmount','status','createdBy','createdAt','updatedAt'],r:['ADMIN','EMPLOYEE','CLIENT']},
    collections:{s:'DB_COLLECTIONS',h:['id','receiptNo','clientId','invoiceId','collectionDate','amount','mode','referenceNo','screenshotUrl','screenshotDriveFileId','notes','receivedBy','status','createdAt'],r:['ADMIN','EMPLOYEE','CLIENT']},
    expenses:{s:'DB_EXPENSES',h:['id','expenseDate','category','description','amount','paidTo','paymentMode','referenceNo','employeeId','status','createdBy','createdAt','updatedAt'],r:['ADMIN','EMPLOYEE']},
    accounts:{s:'DB_ACCOUNTS',h:['id','accountCode','name','group','type','openingBalance','openingSide','bankName','accountNumberLast4','ifsc','active','notes','clientId','createdAt','updatedAt'],r:['ADMIN']},
    vouchers:{s:'DB_ACCOUNTING_VOUCHERS',h:['id','voucherNo','voucherType','date','party','debitAccountId','creditAccountId','amount','mode','referenceNo','narration','attachmentUrl','attachmentDriveFileId','status','createdBy','createdAt','updatedAt','clientId','partyAccountId','taxableValue','gstRate','cgst','sgst','igst','salesPurchaseAccountId','cgstAccountId','sgstAccountId','igstAccountId','inputCgstAccountId','inputSgstAccountId','inputIgstAccountId','referenceType','referenceId','adjustedAmount'],r:['ADMIN']},
    receipts:{s:'DB_ACCOUNTING_RECEIPTS',h:['id','voucherNo','date','receivedFrom','category','depositAccountId','counterAccountId','amount','mode','referenceNo','remarksNo','clientId','invoiceId','referenceType','referenceId','adjustedAmount','referenceAdjustments','narration','attachmentUrl','attachmentDriveFileId','status','createdBy','createdAt','updatedAt'],r:['ADMIN']},
    payments:{s:'DB_ACCOUNTING_PAYMENTS',h:['id','voucherNo','date','paidTo','category','paymentAccountId','counterAccountId','amount','mode','referenceNo','remarksNo','employeeId','claimId','clientId','referenceType','referenceId','adjustedAmount','referenceAdjustments','narration','attachmentUrl','attachmentDriveFileId','status','createdBy','createdAt','updatedAt'],r:['ADMIN']},
    ledger:{s:'DB_ACCOUNTING_LEDGER',h:['id','entryDate','voucherType','voucherId','voucherNo','accountId','accountCode','accountName','group','debit','credit','narration','status','createdBy','createdAt'],r:['ADMIN'],ro:true},
    reimbursement:{s:'DB_REIMBURSEMENT_CLAIMS',h:['id','claimNo','employeeId','employeeName','claimDate','category','description','amountClaimed','amountApproved','amountPaid','status','approvedBy','approvedAt','paidAt','receiptUrl','createdBy','createdAt','updatedAt'],r:['ADMIN']},
    messages:{s:'DB_MESSAGES',h:['id','fromUserId','toUserId','clientId','subject','message','status','createdAt','readAt'],r:['ADMIN','EMPLOYEE','CLIENT']},
    notifications:{s:'DB_NOTIFICATIONS',h:['id','userId','title','message','type','relatedId','readAt','createdAt','module','recordId','actorName','employeeCode','action','detailsJson'],r:['ADMIN','EMPLOYEE','CLIENT']},
    profileChanges:{s:'DB_PROFILE_CHANGES',h:['id','employeeId','employeeName','changesJson','photoFileId','status','submittedAt','reviewedAt','reviewedBy','reviewNote'],r:['ADMIN','EMPLOYEE']},
    supportTickets:{s:'DB_SUPPORT_TICKETS',h:['id','ticketNo','requesterUserId','requesterRole','requesterName','employeeId','clientId','category','subject','description','priority','status','attachmentFileId','attachmentUrl','adminResponse','assignedTo','createdAt','updatedAt','closedAt'],r:['ADMIN','EMPLOYEE','CLIENT']},
    activity:{s:'DB_ACTIVITY_LOG',h:['id','userId','username','role','action','module','recordId','details','createdAt'],r:['ADMIN'],ro:true},
    loginlog:{s:'DB_LOGIN_LOG',h:['id','userId','username','result','createdAt'],r:['ADMIN'],ro:true}
  }
};

function doGet(e){
  const a=(e&&e.parameter&&e.parameter.action)||'health';
  return out_({ok:true,app:'KMMC ERP API',version:KMMC.VERSION,setup:configured_(),action:a});
}
function doPost(e){
  try {
    const q=JSON.parse((e&&e.postData&&e.postData.contents)||'{}');
    return out_({ok:true,data:route_(q.action,q)});
  } catch(err) {
    logError_(err);
    return out_({ok:false,error:String(err&&err.message||'Request failed')});
  }
}
/** Public website enquiry endpoint. Accepts only contact fields, no session or ERP data. */
function publicEnquiry_(q){
  const x=q.record||{};
  const name=String(x.name||'').trim().slice(0,120);
  const email=String(x.email||'').trim().slice(0,180);
  const phone=String(x.phone||'').trim().slice(0,40);
  const service=String(x.service||'General enquiry').trim().slice(0,120);
  const message=String(x.message||'').trim().slice(0,4000);
  const business=String(x.business||'').trim().slice(0,160);
  const source=String(x.source||'website').trim().slice(0,160);
  const interest=String(x.interest||'').trim().slice(0,160);
  const resume=String(x.resume||'').trim().slice(0,500);
  if(!name)throw Error('Name is required.');
  if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('A valid email address is required.');
  if(!phone)throw Error('Phone number is required.');
  if(!message&&!interest)throw Error('Please provide a brief requirement.');
  const consent=x.consent===true||String(x.consent).toLowerCase()==='true';
  if(!consent)throw Error('Please confirm consent to be contacted.');
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try{
    const ss=db_();
    const sheetName='DB_WEBSITE_ENQUIRIES';
    let sh=ss.getSheetByName(sheetName);
    const headers=['id','submittedAt','name','business','email','phone','service','message','interest','resume','source','status','consent'];
    if(!sh){sh=ss.insertSheet(sheetName);sh.appendRow(headers);sh.setFrozenRows(1);}
    else ensureHeaders_(sh,headers);
    const id=uid_(),submittedAt=iso_();
    const record={id,submittedAt,name,business,email,phone,service,message,interest,resume,source,status:'NEW',consent:'TRUE'};
    sh.appendRow(headers.map(k=>record[k]||''));
    return {received:true,reference:id,submittedAt};
  }finally{lock.releaseLock();}
}

/**
 * Look up GST registration details through GSTVerify.
 * This endpoint accepts only a GSTIN; uploaded GST JSON files remain browser-side.
 */
function gstinLookup_(actor,q){
  if(!actor||!['ADMIN','EMPLOYEE'].includes(String(actor.role||'').toUpperCase()))throw Error('Access denied.');
  const gstin=String(q.gstin||'').trim().toUpperCase();
  if(!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin))throw Error('Enter a valid 15-character GSTIN.');
  const url='https://api.gstverify.dubey.app/api/v1/gst/details?gstin='+encodeURIComponent(gstin)+'&full=false';
  const response=UrlFetchApp.fetch(url,{method:'get',muteHttpExceptions:true,followRedirects:true});
  const httpStatus=response.getResponseCode();
  if(httpStatus<200||httpStatus>=300)throw Error('GSTVerify lookup provider returned HTTP '+httpStatus+'.');
  const payload=JSON.parse(response.getContentText()||'{}');
  if(payload.success!==true||!payload.data)throw Error('GSTVerify could not retrieve details for this GSTIN.');
  const d=payload.data;
  return {
    gstin:String(d.gstin||gstin),
    legalName:String(d.lgnm||''),
    tradeName:String(d.tradeNam||''),
    registrationDate:String(d.rgdt||''),
    constitution:String(d.ctb||''),
    taxpayerType:String(d.dty||''),
    status:String(d.sts||''),
    stateJurisdiction:String(d.stj||''),
    centralJurisdiction:String(d.ctj||''),
    principalAddress:String(d.pradr&&d.pradr.adr||d.principal_address||''),
    businessNature:Array.isArray(d.nba)?d.nba:[],
    einvoiceStatus:String(d.einvoiceStatus||''),
    raw:payload
  };
}

function route_(a,q){
  const action=String(a||'');
  if(action==='publicEnquiry')return publicEnquiry_(q);
  if(action==='getEmployeeInvite')return getEmployeeInvite_(q);
  if(action==='submitEmployeeRegistration')return submitEmployeeRegistration_(q);
  const restrictedWrites=['create','update','delete','createUser','createClient','quickCreateClient','updateClient','deleteClient','bulkImportClients','bulkImportEmployees','createEmployee','updateEmployee','deleteEmployee','setUserStatus','clockIn','clockOut','startTaskTimer','taskTransition','driveCreate','driveUpload','driveSave','driveRename','driveDelete','startBreak','stopBreak','updateMyEmployeeProfile','uploadMyProfilePhoto','uploadMyResume','reviewProfileChange','updateSupportTicket','submitManualWorkdoneForApproval','saveWorkdoneDraft','publishWorkdoneDraft','reviewManualWorkdoneRevision','reviewTaskVerification','reviewTaskCancellation','setTaskStatus','setTaskDueToday','setTaskDueTomorrow','submitTaskCancellation','withdrawTaskCancellation','submitTaskForVerification','startTask','completeTask','uploadDocument','sendMessage','markMessagesRead','setLeaveStatus','createInvoice','recordCollection','postReceipt','postVoucher','postPayment','cancelAccountingVoucher'];
  if(restrictedWrites.includes(action)){const actor=auth_(q);if(actor.role==='EMPLOYEE'&&employeeApprovalStatus_(actor)!=='APPROVED')throw Error('Your account is awaiting administrator approval. This action is unavailable until approval.');}
  switch(String(a||'')){
    case 'health':return {app:'KMMC ERP API',version:KMMC.VERSION,setup:configured_()};
    case 'gstinLookup':return gstinLookup_(auth_(q),q);
    case 'getDashboardPreferences':return getDashboardPreferences_(auth_(q));
    case 'saveDashboardPreferences':return saveDashboardPreferences_(auth_(q),q);
    case 'login':return login_(q);
    case 'logout':return logout_(q);
    case 'validateSession':case 'myProfile':return {user:pubUser_(auth_(q))};
    case 'myEmployeeProfile':return myEmployeeProfile_(auth_(q));
    case 'myEmployeeProfilePhotos':return myEmployeeProfilePhotos_(auth_(q));
    case 'myEmployeeProfileHistory':return myEmployeeProfileHistory_(auth_(q));
    case 'myEmployeeDocuments':return myEmployeeDocuments_(auth_(q));
    case 'updateMyEmployeeProfile':return updateMyEmployeeProfile_(auth_(q),q);
    case 'uploadMyProfilePhoto':return uploadMyProfilePhoto_(auth_(q),q);
    case 'uploadMyResume':return uploadMyResume_(auth_(q),q);
    case 'listPendingProfileChanges':return listPendingProfileChanges_(auth_(q));
    case 'reviewProfileChange':return reviewProfileChange_(auth_(q),q);
    case 'createSupportTicket':return createSupportTicket_(auth_(q),q);
    case 'updateSupportTicket':return updateSupportTicket_(auth_(q),q);
    case 'changePassword':return changePassword_(auth_(q),q);
    case 'resetPasswordByRegisteredEmail':return resetPasswordByRegisteredEmail_(q);
    case 'dashboard':return dashboard_(auth_(q));
    case 'list':return list_(auth_(q),q);
    case 'get':return get_(auth_(q),q);
    case 'create':return create_(auth_(q),q);
    case 'update':return update_(auth_(q),q);
    case 'delete':return delete_(auth_(q),q);
    case 'createUser':return createUser_(auth_(q),q);
    case 'listAdministrators':{const u=auth_(q);needSuperAdmin_(u);return rows_('users').filter(x=>isAdminRole_(x.role)).map(pubUser_);}
    case 'adminActivityHistory':return adminActivityHistory_(auth_(q),q);
    case 'developerDiagnostics':return developerDiagnostics_(auth_(q));
    case 'developerDatabaseTest':return developerDatabaseTest_(auth_(q));
    case 'developerCreateBackup':return developerCreateBackup_(auth_(q),q);
    case 'developerRepairClockoutTrigger':return developerRepairClockoutTrigger_(auth_(q),q);
    case 'createClient':return createClient_(auth_(q),q);
    case 'quickCreateClient':return quickCreateClient_(auth_(q),q);
    case 'updateClient':return updateClient_(auth_(q),q);
    case 'deleteClient':return deleteClient_(auth_(q),q);
    case 'bulkImportClients':return bulkImportClients_(auth_(q),q);
    case 'bulkImportEmployees':return bulkImportEmployees_(auth_(q),q);
    case 'createEmployee':return createEmployee_(auth_(q),q);
    case 'createEmployeeInvite':return createEmployeeInvite_(auth_(q),q);
    case 'listEmployeeInvites':return listEmployeeInvites_(auth_(q));
    case 'approveEmployee':return setEmployeeApproval_(auth_(q),q,'APPROVED');
    case 'rejectEmployee':return setEmployeeApproval_(auth_(q),q,'REJECTED');
    case 'updateEmployee':return updateEmployee_(auth_(q),q);
    case 'deleteEmployee':return deleteEmployee_(auth_(q),q);
    case 'setUserStatus':return setUserStatus_(auth_(q),q);
    case 'clockIn':return clockIn_(auth_(q));
    case 'clockOut':return clockOut_(auth_(q));
    case 'timerStatus':return timerStatus_(auth_(q));
    case 'startTaskTimer':return startTaskTimer_(auth_(q),q);
    case 'taskTransition':return taskTransition_(auth_(q),q);
    case 'driveList':return driveList_(auth_(q),q);
    case 'driveRead':return driveRead_(auth_(q),q);
    case 'driveCreate':return driveCreate_(auth_(q),q);
    case 'driveUpload':return driveUpload_(auth_(q),q);
    case 'driveSave':return driveSave_(auth_(q),q);
    case 'driveRename':return driveRename_(auth_(q),q);
    case 'driveDelete':return driveDelete_(auth_(q),q);
    case 'startBreak':return startBreak_(auth_(q));
    case 'stopBreak':return stopBreak_(auth_(q));
    case 'submitManualWorkdoneForApproval':return submitManualWorkdoneForApproval_(auth_(q),q);
    case 'getMyEmployeePreferences':return getMyEmployeePreferences_(auth_(q));
    case 'saveMyEmployeePreferences':return saveMyEmployeePreferences_(auth_(q),q);
    case 'getMyWorkdoneDrafts':return getMyWorkdoneDrafts_(auth_(q));
    case 'saveWorkdoneDraft':return saveWorkdoneDraft_(auth_(q),q);
    case 'publishWorkdoneDraft':return publishWorkdoneDraft_(auth_(q),q);
    case 'reviewManualWorkdoneRevision':return reviewManualWorkdoneRevision_(auth_(q),q);
    case 'listTransferEmployees':return listTransferEmployees_(auth_(q));
    case 'transferTask':return transferTask_(auth_(q),q);
    case 'setTaskStatus':return setTaskStatus_(auth_(q),q);
    case 'setTaskDueToday':return setTaskDueToday_(auth_(q),q);
    case 'setTaskDueTomorrow':return setTaskDueTomorrow_(auth_(q),q);
    case 'submitTaskCancellation':return submitTaskCancellation_(auth_(q),q);
    case 'withdrawTaskCancellation':return withdrawTaskCancellation_(auth_(q),q);
    case 'reviewTaskCancellation':return reviewTaskCancellation_(auth_(q),q);
    case 'submitTaskForVerification':return submitTaskForVerification_(auth_(q),q);
    case 'adminApprovals':return adminApprovals_(auth_(q));
    case 'adminEmployeeActivity':return adminEmployeeActivity_(auth_(q));
    case 'markAdminEmployeeActivityRead':return markAdminEmployeeActivityRead_(auth_(q),q);
    case 'serviceRequestHistory':return serviceRequestHistory_(auth_(q));
    case 'reviewTaskVerification':return reviewTaskVerification_(auth_(q),q);
    case 'startTask':return taskStatus_(auth_(q),q,'IN_PROGRESS');
    case 'completeTask':return taskStatus_(auth_(q),q,'COMPLETED');
    case 'uploadDocument':return uploadDoc_(auth_(q),q);
    case 'chatContacts':return chatContacts_(auth_(q));
    case 'getMessages':return getMessages_(auth_(q),q);
    case 'sendMessage':return sendMessage_(auth_(q),q);
    case 'markMessagesRead':return markMessagesRead_(auth_(q),q);
    case 'setLeaveStatus':return setLeaveStatus_(auth_(q),q);
    case 'createInvoice':return createInvoice_(auth_(q),q);
    case 'recordCollection':return recordCollection_(auth_(q),q);
    case 'clientOutstanding':return outstanding_(auth_(q),q);
    case 'outstandingSummary':return outstandingSummary_(auth_(q));
    case 'accountingReports':{const u=auth_(q);needSuperAdmin_(u);return accountingReports_(u,q);}
    case 'accountingLedger':{const u=auth_(q);needSuperAdmin_(u);return accountingLedger_(u,q);}
    case 'pendingVoucherReferences':{const u=auth_(q);needSuperAdmin_(u);return pendingVoucherReferences_(u,q);}
    case 'postReceipt':{const u=auth_(q);needSuperAdmin_(u);return postAccountingReceipt_(u,q);}
    case 'postVoucher':{const u=auth_(q);needSuperAdmin_(u);return postAccountingVoucher_(u,q);}
    case 'postPayment':{const u=auth_(q);needSuperAdmin_(u);return postAccountingPayment_(u,q);}
    case 'cancelAccountingVoucher':{const u=auth_(q);needSuperAdmin_(u);return cancelAccountingVoucher_(u,q);}
    default:throw Error('Unknown action: '+a);
  }
}

/** Run once after setting KMMC_DATABASE_SPREADSHEET_ID in Script Properties. */
function setupKmmcBackend(){
  const ss=db_();
  Object.keys(KMMC.M).forEach(k=>{
    const d=KMMC.M[k]; let sh=ss.getSheetByName(d.s)||ss.insertSheet(d.s);
    if(!sh.getLastRow())sh.appendRow(d.h); else ensureHeaders_(sh,d.h); sh.setFrozenRows(1);
  });
  [['DB_SESSIONS',['id','userId','tokenHash','expiresAt','createdAt','revokedAt']],
   ['DB_SYSTEM_CONFIG',['key','value','updatedAt']],
   ['DB_ERROR_LOG',['id','action','message','createdAt']],['DB_WORKDONE_DRAFTS',['id','employeeId','workDate','draftJson','status','savedAt','publishedAt','publishResult']],['DB_WORKDONE_PUBLISH_LOG',['id','employeeId','workDate','attemptNo','publicationStatus','source','createdAt']],['DB_EMPLOYEE_INVITES',['id','email','tokenHash','expiresAt','status','createdAt','createdBy','registeredEmployeeId','registeredAt','lastSentAt']]].forEach(x=>{
    let sh=ss.getSheetByName(x[0])||ss.insertSheet(x[0]);if(!sh.getLastRow())sh.appendRow(x[1]);sh.setFrozenRows(1);
  });
  const p=PropertiesService.getScriptProperties();
  if(p.getProperty('KMMC_DOCUMENTS_FOLDER_ID'))ensureClientDocumentationRoot_();
  installAutoClockOutTrigger_();
  removeWorkdoneNightPublishTrigger_();
  if(!p.getProperty(KMMC.SECRET_PROP))p.setProperty(KMMC.SECRET_PROP,Utilities.getUuid()+Utilities.getUuid());
  return 'Database tabs initialized. Next run setupKmmcAdminFromProperties().';
}
/**
 * DESTRUCTIVE DATABASE RESET.
 * To run safely, first set Script Property KMMC_RESET_CONFIRMATION=RESET KMMC DATABASE,
 * then run resetCompleteDatabase() from the Apps Script editor.
 * A full Drive backup is created before any database sheet is removed.
 * The configured central database spreadsheet is rebuilt with empty schema tabs.
 */
function resetCompleteDatabase(){
  const confirmation=PropertiesService.getScriptProperties().getProperty('KMMC_RESET_CONFIRMATION')||'';
  if(String(confirmation)!=='RESET KMMC DATABASE'){
    return 'NOT RESET. To proceed, add Script Property KMMC_RESET_CONFIRMATION with exact value RESET KMMC DATABASE, then run resetCompleteDatabase() again. This permanently clears the configured KMMC database after creating a Drive backup.';
  }
  const id=PropertiesService.getScriptProperties().getProperty(KMMC.DB_PROP);
  if(!id)throw Error('Database spreadsheet ID is not configured. Nothing was changed.');
  const ss=SpreadsheetApp.openById(id);
  const stamp=Utilities.formatDate(new Date(),'Asia/Kolkata','yyyyMMdd-HHmmss');
  const backupName='KMMC_DATABASE_BACKUP_BEFORE_RESET_'+stamp;
  const backup=DriveApp.getFileById(id).makeCopy(backupName);
  if(!backup||!backup.getId())throw Error('Backup creation failed. Database was not reset.');
  const sheets=ss.getSheets();
  if(!sheets.length)throw Error('Database spreadsheet has no sheets. Backup created; reset stopped.');
  // Google Sheets must retain at least one sheet. Keep one temporarily, remove every other
  // sheet, then clear and rename the remaining sheet before rebuilding the database schema.
  const keeper=sheets[0];
  for(let i=sheets.length-1;i>=1;i--)ss.deleteSheet(sheets[i]);
  keeper.clear();
  keeper.setName('_RESET_TEMP_');
  setupKmmcBackend();
  const temp=ss.getSheetByName('_RESET_TEMP_');
  if(temp)ss.deleteSheet(temp);
  // Revoke cached sessions so nobody can continue with an old in-memory session.
  PropertiesService.getScriptProperties().deleteProperty('KMMC_RESET_CONFIRMATION');
  return 'RESET COMPLETE. All original sheets/data in the configured database spreadsheet were removed and empty database tabs recreated. Backup: '+backupName+' (Drive file ID: '+backup.getId()+'). Set KMMC_ADMIN_PASSWORD in Script Properties, then run setupKmmcAdminFromProperties() to create a new admin login.';
}

/** Set KMMC_ADMIN_PASSWORD (12+ chars) and optional KMMC_ADMIN_USERNAME in Script Properties, then run once. */
function setupKmmcAdminFromProperties(){
  if(!configured_())throw Error('Run setupKmmcBackend() first.');
  const p=PropertiesService.getScriptProperties(), pass=p.getProperty('KMMC_ADMIN_PASSWORD');
  if(pass===null||pass===undefined||pass==='')throw Error('Set a non-empty KMMC_ADMIN_PASSWORD in Script Properties.');
  const username=(p.getProperty('KMMC_ADMIN_USERNAME')||'admin').trim().toLowerCase();
  const old=rows_('users').find(u=>String(u.username).toLowerCase()===username), salt=Utilities.getUuid(), now=iso_();
  const u={id:old?old.id:uid_(),username:username,passwordHash:hash_(pass,salt),salt:salt,role:'ADMIN',name:'KMMC Administrator',email:'',phone:'',clientId:'',employeeId:'',status:'ACTIVE',createdAt:old?old.createdAt:now,updatedAt:now,lastLoginAt:''};
  old?write_('users',u.id,u):append_('users',u);
  p.deleteProperty('KMMC_ADMIN_PASSWORD');
  return 'Admin bootstrapped. Temporary password property deleted. Keep the password securely.';
}
/**
 * One-time migration/setup for the primary Developer account.
 * Preserves the existing bootstrap ADMIN password hash when available.
 * If no bootstrap account exists, uses KMMC_ADMIN_PASSWORD from Script Properties.
 */
function setupKmmcDeveloperAccount(){
  if(!configured_())throw Error('Run setupKmmcBackend() first.');
  const lock=LockService.getScriptLock();lock.waitLock(30000);
  try{
    const users=rows_('users'), target='dev1';
    let dev=users.find(x=>String(x.username||'').trim().toLowerCase()===target);
    if(dev){
      if(!['ADMIN','DEVELOPER'].includes(String(dev.role||'').toUpperCase()))throw Error('Dev1 is already assigned to a non-administrator account. Resolve the username conflict before setup.');
      dev.role='DEVELOPER';dev.name=dev.name||'KMMC Developer';dev.status='ACTIVE';dev.updatedAt=iso_();write_('users',dev.id,dev);
      return 'Developer account Dev1 is ready. Existing password retained.';
    }
    const props=PropertiesService.getScriptProperties();
    const configuredName=String(props.getProperty('KMMC_ADMIN_USERNAME')||'admin').trim().toLowerCase();
    const legacy=users.find(x=>String(x.username||'').trim().toLowerCase()===configuredName&&String(x.role||'').toUpperCase()==='ADMIN');
    if(legacy){
      if(users.some(x=>String(x.username||'').trim().toLowerCase()===target))throw Error('User ID Dev1 is already in use.');
      legacy.username='Dev1';legacy.role='DEVELOPER';legacy.name=legacy.name||'KMMC Developer';legacy.status='ACTIVE';legacy.updatedAt=iso_();write_('users',legacy.id,legacy);
      return 'Developer account created as Dev1 by migrating the existing bootstrap account. Existing password retained.';
    }
    const pass=props.getProperty('KMMC_ADMIN_PASSWORD');
    if(!pass)throw Error('No existing bootstrap admin account or KMMC_ADMIN_PASSWORD property was found. Set KMMC_ADMIN_PASSWORD in Script Properties, then run setupKmmcDeveloperAccount() again.');
    const salt=Utilities.getUuid(),now=iso_();
    const u={id:uid_(),username:'Dev1',passwordHash:hash_(pass,salt),salt:salt,role:'DEVELOPER',name:'KMMC Developer',email:'',phone:'',clientId:'',employeeId:'',status:'ACTIVE',mustChangePassword:false,createdAt:now,updatedAt:now,lastLoginAt:''};
    append_('users',u);props.deleteProperty('KMMC_ADMIN_PASSWORD');
    return 'Developer account Dev1 created. Bootstrap password property deleted after secure hash storage.';
  }finally{lock.releaseLock();}
}

function login_(q){
  const pass=String(q.password||''), requestedRole=String(q.role||'').trim().toUpperCase();
  let name=String(q.username||'').trim().toLowerCase(), u=null;
  if(!pass)throw Error('Password required.');
  if(!name)throw Error('User ID required.');
  u=rows_('users').find(x=>String(x.username).trim().toLowerCase()===name);
  if(u&&requestedRole==='ADMIN'&&!['ADMIN','OFFICE_ADMIN','SUPER_ADMIN','DEVELOPER'].includes(String(u.role).toUpperCase()))u=null;
  else if(u&&requestedRole&&requestedRole!=='ADMIN'&&String(u.role).toUpperCase()!==requestedRole)u=null;
  if(!u||u.status!=='ACTIVE'||hash_(pass,String(u.salt))!==String(u.passwordHash)){loginLog_(u&&u.id||'',name,'FAILED');throw Error('Invalid username or password.');}
  const token=uid_()+'.'+uid_(), th=sha_(token), now=new Date(), exp=new Date(now.getTime()+KMMC.SESSION_HOURS*3600000);
  rawAppend_('DB_SESSIONS',{id:uid_(),userId:u.id,tokenHash:th,expiresAt:exp.toISOString(),createdAt:now.toISOString(),revokedAt:''});
  CacheService.getScriptCache().put('s_'+th,JSON.stringify({userId:u.id,expiresAt:exp.toISOString()}),KMMC.SESSION_HOURS*3600);
  u.lastLoginAt=iso_();u.updatedAt=iso_();write_('users',u.id,u);loginLog_(u.id,name,'SUCCESS');activity_(u,'LOGIN','auth',u.id,'');
  return {token:token,expiresAt:exp.toISOString(),user:pubUser_(u),mustChangePassword:u.mustChangePassword===true||String(u.mustChangePassword).toUpperCase()==='TRUE'};
}
function auth_(q){
  const t=String(q.token||q.sessionToken||'');if(!t)throw Error('Login required.');
  const h=sha_(t);let s=CacheService.getScriptCache().get('s_'+h);
  s=s?JSON.parse(s):rawRows_('DB_SESSIONS').find(x=>x.tokenHash===h&&!x.revokedAt);
  if(!s||new Date(s.expiresAt).getTime()<=Date.now())throw Error('Session expired. Please log in again.');
  const u=rows_('users').find(x=>x.id===s.userId);
  if(!u||u.status!=='ACTIVE')throw Error('Account inactive.');
  return u;
}
function logout_(q){
  const u=auth_(q),h=sha_(String(q.token||q.sessionToken));
  rawRows_('DB_SESSIONS').filter(s=>s.tokenHash===h&&!s.revokedAt).forEach(s=>rawWrite_('DB_SESSIONS',s.id,Object.assign({},s,{revokedAt:iso_()})));
  CacheService.getScriptCache().remove('s_'+h);activity_(u,'LOGOUT','auth',u.id,'');return {loggedOut:true};
}
function resetPasswordByRegisteredEmail_(q){
  const role=String(q.role||'').toUpperCase();
  if(role!=='CLIENT'&&role!=='EMPLOYEE')throw Error('Password recovery is available for Customer and Employee accounts only.');
  const identifier=String(q.username||q.userId||'').trim().toLowerCase();
  const email=String(q.email||'').trim().toLowerCase();
  const newPassword=String(q.newPassword||'');
  if(!identifier||!email)throw Error('Enter your User ID and registered email address.');
  if(newPassword.length<8)throw Error('New password must be at least 8 characters.');
  if(newPassword.length>128)throw Error('Password is too long.');
  const u=rows_('users').find(x=>{
    if(String(x.role||'').toUpperCase()!==role||String(x.status||'').toUpperCase()!=='ACTIVE')return false;
    const userMatch=[x.username,x.employeeId,x.clientId].some(v=>String(v||'').trim().toLowerCase()===identifier);
    return userMatch&&String(x.email||'').trim().toLowerCase()===email;
  });
  if(!u)throw Error('User ID and registered email do not match our active records.');
  u.salt=uid_();u.passwordHash=hash_(newPassword,u.salt);u.mustChangePassword=false;u.updatedAt=iso_();write_('users',u.id,u);
  rawRows_('DB_SESSIONS').filter(s=>String(s.userId)===String(u.id)&&!s.revokedAt).forEach(s=>rawWrite_('DB_SESSIONS',s.id,Object.assign({},s,{revokedAt:iso_()})));
  activity_(u,'PASSWORD_RESET','auth',u.id,'Reset using registered email verification');
  return {reset:true,message:'Password changed successfully. Please sign in with your new password.'};
}
function changePassword_(u,q){
  if(String(q.newPassword||'').length<1)throw Error('New password is required.');
  if(!u.mustChangePassword&&hash_(String(q.currentPassword||''),u.salt)!==u.passwordHash)throw Error('Current password incorrect.');
  u.salt=uid_();u.passwordHash=hash_(q.newPassword,u.salt);u.mustChangePassword=false;u.updatedAt=iso_();write_('users',u.id,u);activity_(u,'CHANGE_PASSWORD','auth',u.id,'');return {changed:true};
}
function createUser_(admin,q){
  needAdmin_(admin);const x=q.record||{},username=String(x.username||'').trim().toLowerCase(),pass=String(x.password||''),role=String(x.role||'').toUpperCase();
  if(['OFFICE_ADMIN','SUPER_ADMIN','DEVELOPER'].includes(role)){
    if(role==='OFFICE_ADMIN'&&!isSuperAdmin_(admin))throw Error('Only Super Admin or Developer can create an Office Admin.');
    if(role==='SUPER_ADMIN'&&!isDeveloper_(admin))throw Error('Only Developer can create a Super Admin.');
    if(role==='DEVELOPER'&&!isDeveloper_(admin))throw Error('Only Developer can create another Developer.');
  }else if(!['EMPLOYEE','CLIENT'].includes(role))throw Error('Unsupported account role.');
  if(['OFFICE_ADMIN','SUPER_ADMIN','DEVELOPER'].includes(role)&&(!String(x.name||'').trim()||!String(x.email||'').trim()))throw Error('Administrator name and registered email are required.');
  if(!/^[a-z0-9._-]{3,60}$/.test(username))throw Error('Username must be 3–60 letters/numbers/dot/underscore/hyphen.');
  if(!pass)throw Error('Initial password is required.');

  if(rows_('users').some(u=>String(u.username).toLowerCase()===username))throw Error('Username already exists.');
  if(role==='CLIENT'&&!x.clientId)throw Error('Client login requires clientId.');
  if(role==='EMPLOYEE'&&!x.employeeId)throw Error('Employee login requires employeeId.');
  const salt=uid_(),now=iso_(),u={id:uid_(),username,passwordHash:hash_(pass,salt),salt,role,name:String(x.name||username),email:String(x.email||''),phone:String(x.phone||''),clientId:String(x.clientId||''),employeeId:String(x.employeeId||''),status:'ACTIVE',mustChangePassword:x.mustChangePassword===false?false:true,createdAt:now,updatedAt:now,lastLoginAt:''};
  append_('users',u);activity_(admin,'CREATE_USER','users',u.id,role);return pubUser_(u);
}
function setUserStatus_(admin,q){
  needAdmin_(admin);const u=rows_('users').find(x=>x.id===String(q.id));if(!u)throw Error('User not found.');
  if(isAdminRole_(u.role)){
    if(isDeveloper_(u))throw Error('Developer accounts are protected from ordinary user management.');
    if(u.role==='ADMIN'&&!isDeveloper_(admin))throw Error('Legacy ADMIN accounts can only be managed by Developer.');
    if(u.role==='SUPER_ADMIN'&&!isDeveloper_(admin))throw Error('Only Developer can modify a Super Admin.');
    if(u.role==='OFFICE_ADMIN'&&!isSuperAdmin_(admin))throw Error('Only Super Admin or Developer can modify an Office Admin.');
  }
  const st=String(q.status||'').toUpperCase();if(['ACTIVE','INACTIVE','LOCKED'].indexOf(st)<0)throw Error('Invalid status.');
  if(u.id===admin.id&&st!=='ACTIVE')throw Error('Cannot deactivate own account.');
  u.status=st;u.updatedAt=iso_();write_('users',u.id,u);activity_(admin,'SET_ADMIN_STATUS','users',u.id,st);return pubUser_(u);
}
function dashboard_(u){
  const role=u.role, keys=isSuperAdmin_(u)?Object.keys(KMMC.M):isAdmin_(u)?Object.keys(KMMC.M).filter(k=>!['accounts','receipts','payments','vouchers','reports','users','activity','loginlog'].includes(k)):role==='CLIENT'?['tasks','documents','invoices','collections','messages','notifications']:['clients','tasks','time','workdone','attendance','leave','documents','invoices','collections','expenses','messages','notifications'];
  const counts={};keys.forEach(k=>counts[k]=rows_(k).filter(r=>visible_(u,k,r)).length);
  const result={user:pubUser_(u),counts,outstanding:outstandingSummary_(u)};
  if(String(role).toUpperCase()==='OFFICE_ADMIN')result.employeeLiveStatus_=employeeLiveStatus_();
  return result;
}
function employeeLiveStatus_(){
  const employees=rows_('employees'),users=rows_('users'),attendance=rows_('attendance'),time=rows_('time'),tasks=rows_('tasks'),clients=rows_('clients'),day=localDay_(new Date());
  const result=employees.map(e=>{
    const account=users.find(x=>String(x.role)==='EMPLOYEE'&&String(x.employeeId)===String(e.id));
    const att=attendance.filter(x=>String(x.employeeId)===String(e.id)&&dateKey_(x.workDate)===day&&!x.checkOut).sort((a,b)=>String(b.checkIn||'').localeCompare(String(a.checkIn||'')))[0]||null;
    const active=att?time.filter(x=>String(x.employeeId)===String(e.id)&&dateKey_(x.workDate)===day&&!x.endTime&&['WORK','BREAK'].includes(String(x.entryType||'').toUpperCase())).sort((a,b)=>String(b.startTime||'').localeCompare(String(a.startTime||'')))[0]||null:null;
    const task=active&&active.taskId?tasks.find(x=>String(x.id)===String(active.taskId)):null,client=task&&task.clientId?clients.find(x=>String(x.id)===String(task.clientId)):null;
    const accountStatus=String(account&&account.status||e.status||'ACTIVE').toUpperCase(),approval=String(e.approvalStatus||'APPROVED').toUpperCase();
    const workingStatus=accountStatus!=='ACTIVE'?'ACCOUNT INACTIVE':approval!=='APPROVED'?'PENDING APPROVAL':!att?'NOT CLOCKED IN':active&&String(active.entryType).toUpperCase()==='BREAK'?'ON BREAK':'WORKING';
    return {employeeId:e.id,employeeCode:e.employeeCode||'',name:e.name||account&&account.name||'Employee',department:e.department||'',designation:e.designation||'',accountStatus,approvalStatus:approval,workingStatus,clockInAt:att&&att.checkIn||'',taskId:task&&task.id||'',taskTitle:task&&(task.title||task.description)||active&&active.description||'',jobNumber:task&&task.jobNumber||active&&active.jobNumber||'',clientName:client&&client.name||'',timerStartedAt:active&&active.startTime||''};
  }).sort((a,b)=>{const rank=x=>x.workingStatus==='WORKING'?0:x.workingStatus==='ON BREAK'?1:x.workingStatus==='NOT CLOCKED IN'?2:3;return rank(a)-rank(b)||String(a.name).localeCompare(String(b.name));});
  return {employees:result,counts:{total:result.length,working:result.filter(x=>x.workingStatus==='WORKING').length,onBreak:result.filter(x=>x.workingStatus==='ON BREAK').length,notClockedIn:result.filter(x=>x.workingStatus==='NOT CLOCKED IN').length,pendingApproval:result.filter(x=>x.workingStatus==='PENDING APPROVAL').length}};
}
function list_(u,q){
  const k=module_(q.module);authorize_(u,k,'read');if(k==='time')ensureHeaders_(sheet_(KMMC.M.time.s),KMMC.M.time.h);if(k==='tasks')ensureHeaders_(sheet_(KMMC.M.tasks.s),KMMC.M.tasks.h);let a=rows_(k).filter(r=>visible_(u,k,r));
  if(q.filter&&typeof q.filter==='object')Object.keys(q.filter).forEach(f=>{a=a.filter(r=>String(r[f]??'')===String(q.filter[f]));});
  const limit=Math.min(Math.max(Number(q.limit||100),1),KMMC.MAX_PAGE),offset=Math.max(Number(q.offset||0),0);
  const clients= (k==='tasks'||k==='time'||k==='workdone'||k==='documents')?rows_('clients'):[];const records=a.slice(offset,offset+limit).map(r=>{const out=publicRec_(k,r);if(['tasks','time','workdone','documents'].includes(k)){const c=clients.find(x=>String(x.id)===String(r.clientId));if(c){out.clientCode=String(c.clientCode||'');out.clientName=String(c.name||'');}}return out;});return {records,total:a.length,limit,offset};
}
function get_(u,q){const k=module_(q.module);authorize_(u,k,'read');const r=rows_(k).find(x=>x.id===String(q.id));if(!r||!visible_(u,k,r))throw Error('Record not found/access denied.');return publicRec_(k,r);}

function ensureWorkdoneSupportSheets_(){const ss=db_(),defs=[['DB_WORKDONE_DRAFTS',['id','employeeId','workDate','draftJson','status','savedAt','publishedAt','publishResult']],['DB_WORKDONE_PUBLISH_LOG',['id','employeeId','workDate','attemptNo','publicationStatus','source','createdAt']]];defs.forEach(([name,headers])=>{let sh=ss.getSheetByName(name);if(!sh){sh=ss.insertSheet(name);sh.appendRow(headers);sh.setFrozenRows(1);}else ensureHeaders_(sh,headers);});}
function workdonePublishAttempts_(employeeId,day){
  ensureWorkdoneSupportSheets_();return rawRows_('DB_WORKDONE_PUBLISH_LOG').filter(x=>String(x.employeeId)===String(employeeId)&&String(x.workDate)===String(day)).length;
}
function normalizeWorkdoneDate_(value){
  const v=String(value||'').trim();let y,m,d,match;
  if((match=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))){y=Number(match[1]);m=Number(match[2]);d=Number(match[3]);}
  else if((match=v.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/))){d=Number(match[1]);m=Number(match[2]);y=Number(match[3]);}
  else throw Error('A valid Workdone date is required.');
  const dt=new Date(Date.UTC(y,m-1,d));if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d)throw Error('A valid Workdone date is required.');
  return String(y).padStart(4,'0')+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
}
function workdoneRecordsFromDraft_(employeeId,draft){
  const day=normalizeWorkdoneDate_(draft.date||draft.workDate);
  const rows=Array.isArray(draft.rows)?draft.rows:[];if(!rows.length)throw Error('No Workdone lines found in the saved draft.');
  if(rows.length>100)throw Error('A Workdone draft cannot contain more than 100 lines.');
  const out=[];
  rows.forEach((r,i)=>{
    const from=String(r.from||'').trim(),to=String(r.to||'').trim(),status=String(r.status||'Completed'),isBreak=status==='Break';
    const jobNumber=String(r.jobNumber||'').trim(),clientId=String(r.clientId||''),taskId=String(r.taskId||''),description=String(r.description||'').trim(),calls=Math.max(0,Number(r.calls)||0);
    if(!from&&!to&&!jobNumber&&!clientId&&!taskId&&!description&&!r.status&&!r.calls)return;
    if(!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(from))throw Error('Enter a valid From time on line '+(i+1)+'.');
    if(to&&!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(to))throw Error('Enter a valid To time on line '+(i+1)+'.');
    if(isBreak&&!to)throw Error('Enter an Out time for break line '+(i+1)+'.');
    if(to&&to<from)throw Error('Out time cannot be earlier than From time on line '+(i+1)+'.');
    if(i>0){const prev=String(rows[i-1].to||'');if(prev&&from!==prev)throw Error('Line '+(i+1)+' must start at the previous line Out time ('+prev+').');}
    const startTime=day+'T'+from+':00+05:30',endTime=to?day+'T'+to+':00+05:30':'',seconds=endTime?Math.max(0,Math.floor((Date.parse(endTime)-Date.parse(startTime))/1000)):0;
    out.push({employeeId:String(employeeId),workDate:day,entryType:isBreak?'BREAK':'WORK',jobNumber:isBreak?'250':jobNumber,clientId:isBreak?'':clientId,taskId:isBreak?'':taskId,startTime,endTime,minutes:Math.round(seconds/60),seconds,description:isBreak?'':description,calls:isBreak?0:calls,source:'MANUAL',isManual:true,status:isBreak?'Break':status,revisionScope:'FULL_DAY',workdoneInTime:String(draft.workdoneIn||''),workdoneOutTime:String(draft.workdoneOut||'')});
  });
  if(!out.length)throw Error('Enter at least one work line before publishing.');
  return {day,records:out};
}
function publishWorkdoneRecords_(employeeId,records,options){
  const opts=options||{},force=opts.force===true,day=String(records[0].workDate||''),now=iso_(),attempt=workdonePublishAttempts_(employeeId,day)+1,needsApproval=!force&&attempt>2,group=uid_(),created=[];
  if(!records.length)throw Error('No Workdone records supplied.');
  if(records.some(x=>String(x.employeeId)!==String(employeeId)||String(x.workDate)!==day))throw Error('All Workdone lines must belong to the same employee and work date.');
  records.forEach(x=>{
    if(!['WORK','BREAK'].includes(String(x.entryType||'').toUpperCase()))throw Error('Only WORK and BREAK entries can be published.');
    const r=sanitize_('time',Object.assign({},x,{publicationStatus:needsApproval?'PENDING_APPROVAL':'PUBLISHED',revisionGroupId:group,logTime:now}));
    r.id=uid_();r.createdAt=now;r.updatedAt=now;append_('time',r);created.push(r);
  });
  if(!needsApproval){
    const fullDay=records.some(x=>String(x.revisionScope||'')==='FULL_DAY');
    rows_('time').filter(x=>String(x.employeeId)===String(employeeId)&&String(x.workDate)===day&&String(x.revisionGroupId||'')!==group&&['WORK','BREAK'].includes(String(x.entryType||'').toUpperCase())&&String(x.publicationStatus||'PUBLISHED')==='PUBLISHED'&&(fullDay||(String(x.source||'').toUpperCase()==='MANUAL'&&x.isManual===true))).forEach(old=>{old.publicationStatus='SUPERSEDED';old.updatedAt=now;write_('time',old.id,old);});
  }else{
    const admins=rows_('users').filter(a=>isAdmin_(a)&&String(a.status||'ACTIVE').toUpperCase()==='ACTIVE');
    admins.forEach(a=>{try{rawAppend_('DB_NOTIFICATIONS',{id:uid_(),userId:a.id,title:'Workdone revision approval required',message:String(opts.employeeName||employeeId)+' submitted '+created.length+' revised work line(s) for '+day+'. Publication attempt '+attempt+'. Revision: '+group,type:'WORKDONE_APPROVAL',relatedId:group,readAt:'',createdAt:now});}catch(e){logError_(e);}});
  }
  rawAppend_('DB_WORKDONE_PUBLISH_LOG',{id:uid_(),employeeId:String(employeeId),workDate:day,attemptNo:attempt,publicationStatus:needsApproval?'PENDING_APPROVAL':'PUBLISHED',source:opts.source||'EMPLOYEE',createdAt:now});
  if(opts.draftId){const sh=sheet_('DB_WORKDONE_DRAFTS'),draftRow=rawRows_('DB_WORKDONE_DRAFTS').find(x=>String(x.id)===String(opts.draftId));if(draftRow){draftRow.status='PUBLISHED';draftRow.publishedAt=now;draftRow.publishResult=needsApproval?'PENDING_APPROVAL':'PUBLISHED';rawWrite_('DB_WORKDONE_DRAFTS',draftRow.id,draftRow);}}
  if(opts.actor)activity_(opts.actor,needsApproval?'SUBMIT_WORKDONE_REVISION':'PUBLISH_WORKDONE','time',group,created.length+' line(s); attempt '+attempt);
  return {submitted:true,published:!needsApproval,requiresApproval:needsApproval,publicationStatus:needsApproval?'PENDING_APPROVAL':'PUBLISHED',revisionGroupId:group,count:created.length,attemptNo:attempt,remainingDirectPublications:Math.max(0,2-attempt),logTime:now};
}
function submitManualWorkdoneForApproval_(u,q){
  if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  ensureHeaders_(sheet_(KMMC.M.time.s),KMMC.M.time.h);
  const records=Array.isArray(q.records)?q.records:[];if(!records.length)throw Error('No revised work lines supplied.');
  if(records.length>100)throw Error('A revision cannot contain more than 100 work lines.');
  return publishWorkdoneRecords_(u.employeeId,records,{actor:u,employeeName:u.name,source:'EMPLOYEE_EDIT'});
}
function getMyWorkdoneDrafts_(u){
  if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  ensureWorkdoneSupportSheets_();
  return {records:rawRows_('DB_WORKDONE_DRAFTS')
    .filter(x=>String(x.employeeId)===String(u.employeeId)&&String(x.status)==='DRAFT')
    .map(x=>{let draft={};try{draft=JSON.parse(x.draftJson||'{}');}catch(e){}
      return {id:String(x.id||''),workDate:String(x.workDate||draft.date||''),savedAt:String(x.savedAt||''),status:'DRAFT',draft};
    })
    .sort((a,b)=>String(b.workDate).localeCompare(String(a.workDate))||String(b.savedAt).localeCompare(String(a.savedAt)))};
}
function saveWorkdoneDraft_(u,q){
  ensureWorkdoneSupportSheets_();if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const draft=q.draft||{},day=normalizeWorkdoneDate_(draft.date||draft.workDate);draft.date=day;
  if(!Array.isArray(draft.rows)||draft.rows.length>100)throw Error('Draft must contain up to 100 work lines.');
  const json=JSON.stringify(draft);if(json.length>45000)throw Error('Workdone draft is too large to save.');
  const sh=sheet_('DB_WORKDONE_DRAFTS'),existing=rawRows_('DB_WORKDONE_DRAFTS').find(x=>String(x.employeeId)===String(u.employeeId)&&String(x.workDate)===day&&String(x.status)==='DRAFT'),now=iso_();
  const rec={id:existing?existing.id:uid_(),employeeId:String(u.employeeId),workDate:day,draftJson:json,status:'DRAFT',savedAt:now,publishedAt:'',publishResult:''};
  if(existing)rawWrite_('DB_WORKDONE_DRAFTS',existing.id,rec);else rawAppend_('DB_WORKDONE_DRAFTS',rec);
  return {saved:true,workDate:day,savedAt:now};
}
function publishWorkdoneDraft_(u,q){
  if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const draft=q.draft||{},day=normalizeWorkdoneDate_(draft.date||draft.workDate);draft.date=day;
  const saved=saveWorkdoneDraft_(u,{draft});
  const row=rawRows_('DB_WORKDONE_DRAFTS').find(x=>String(x.employeeId)===String(u.employeeId)&&String(x.workDate)===day&&String(x.status)==='DRAFT');
  const parsed=workdoneRecordsFromDraft_(u.employeeId,draft);
  return publishWorkdoneRecords_(u.employeeId,parsed.records,{actor:u,employeeName:u.name,source:'EMPLOYEE',draftId:row&&row.id});
}
function autoPublishWorkdoneDraftsAtNinePm(){
  ensureWorkdoneSupportSheets_();const now=new Date(),clock=localClock_(now);if(clock<'21:00:00')return 'Before 9 PM IST.';
  const day=localDay_(now),props=PropertiesService.getScriptProperties(),last=String(props.getProperty('KMMC_WORKDONE_AUTO_PUBLISH_DAY')||'');
  if(last===day)return 'Workdone drafts already processed for '+day+'.';
  const lock=LockService.getScriptLock();lock.waitLock(30000);
  try{
    const drafts=rawRows_('DB_WORKDONE_DRAFTS').filter(x=>String(x.status)==='DRAFT'&&String(x.workDate)<=day),results=[];let failed=0;
    drafts.forEach(row=>{try{const draft=JSON.parse(row.draftJson||'{}'),parsed=workdoneRecordsFromDraft_(row.employeeId,draft);const result=publishWorkdoneRecords_(row.employeeId,parsed.records,{force:true,source:'AUTO_9PM',draftId:row.id});results.push({employeeId:row.employeeId,workDate:row.workDate,result});}catch(e){failed++;logError_({action:'AUTO_PUBLISH_WORKDONE',message:String(e&&e.message||e)});}});
    if(!failed)props.setProperty('KMMC_WORKDONE_AUTO_PUBLISH_DAY',day);
    return 'Auto-published '+results.length+' Workdone draft(s) for '+day+'. Failed: '+failed+'.';
  }finally{lock.releaseLock();}
}
function removeWorkdoneNightPublishTrigger_(){
  const name='autoPublishWorkdoneDraftsAtNinePm';
  ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()===name).forEach(t=>ScriptApp.deleteTrigger(t));
}
// Retained only as a safe no-op for any legacy manual trigger invocation.
function autoPublishWorkdoneDraftsAtNinePm(){
  removeWorkdoneNightPublishTrigger_();
  return 'Automatic 9 PM Workdone publishing is disabled. Drafts remain unpublished until the employee publishes them.';
}

function reviewManualWorkdoneRevision_(admin,q){
  needAdmin_(admin);const group=String(q.revisionGroupId||''),decision=String(q.decision||'').toUpperCase();
  if(!group||!['APPROVE','REJECT'].includes(decision))throw Error('A revision and valid decision are required.');
  const pending=rows_('time').filter(x=>String(x.revisionGroupId||'')===group&&String(x.publicationStatus||'')==='PENDING_APPROVAL');
  if(!pending.length)throw Error('Pending workdone revision not found.');
  const now=iso_();
  if(decision==='APPROVE'){
    const employeeId=String(pending[0].employeeId),day=String(pending[0].workDate);
    const fullDay=pending.some(x=>String(x.revisionScope||'')==='FULL_DAY');rows_('time').filter(x=>String(x.employeeId)===employeeId&&String(x.workDate)===day&&['WORK','BREAK'].includes(String(x.entryType||'').toUpperCase())&&String(x.publicationStatus||'PUBLISHED')==='PUBLISHED'&&(fullDay||(String(x.source||'').toUpperCase()==='MANUAL'&&x.isManual===true))).forEach(old=>{old.publicationStatus='SUPERSEDED';old.updatedAt=now;write_('time',old.id,old);});
    const workdoneTimeRevision=pending.find(r=>Object.prototype.hasOwnProperty.call(r,'revisionWorkdoneInTime')||Object.prototype.hasOwnProperty.call(r,'revisionWorkdoneOutTime'));if(workdoneTimeRevision){if(Object.prototype.hasOwnProperty.call(workdoneTimeRevision,'revisionWorkdoneInTime'))workdoneTimeRevision.workdoneInTime=workdoneTimeRevision.revisionWorkdoneInTime;if(Object.prototype.hasOwnProperty.call(workdoneTimeRevision,'revisionWorkdoneOutTime'))workdoneTimeRevision.workdoneOutTime=workdoneTimeRevision.revisionWorkdoneOutTime;}pending.forEach(r=>{r.publicationStatus='PUBLISHED';r.logTime=now;r.updatedAt=now;write_('time',r.id,r);});const attendanceRevision=pending.find(r=>Object.prototype.hasOwnProperty.call(r,'revisionAttendanceCheckIn')||Object.prototype.hasOwnProperty.call(r,'revisionAttendanceCheckOut'));if(attendanceRevision){const att=rows_('attendance').find(x=>String(x.employeeId)===employeeId&&String(x.workDate)===day);const patch={};if(Object.prototype.hasOwnProperty.call(attendanceRevision,'revisionAttendanceCheckIn'))patch.checkIn=attendanceRevision.revisionAttendanceCheckIn;if(Object.prototype.hasOwnProperty.call(attendanceRevision,'revisionAttendanceCheckOut'))patch.checkOut=attendanceRevision.revisionAttendanceCheckOut;if(att){const updated=Object.assign({},att,patch,{updatedAt:now});write_('attendance',att.id,updated);}else if(patch.checkIn||patch.checkOut){const created=sanitize_('attendance',{employeeId,workDate:day,checkIn:patch.checkIn||'',checkOut:patch.checkOut||'',status:'PRESENT'});created.id=uid_();created.createdAt=now;created.updatedAt=now;append_('attendance',created);}}
  }else pending.forEach(r=>{r.publicationStatus='REJECTED';r.updatedAt=now;write_('time',r.id,r);});
  activity_(admin,decision+'_WORKDONE_REVISION','time',group,String(pending.length)+' line(s)');
  const employee=rows_('users').find(x=>String(x.role)==='EMPLOYEE'&&String(x.employeeId)===String(pending[0].employeeId));
  if(employee)try{rawAppend_('DB_NOTIFICATIONS',{id:uid_(),userId:employee.id,title:'Manual Workdone revision '+(decision==='APPROVE'?'approved':'rejected'),message:'Your revised workdone for '+String(pending[0].workDate)+' was '+decision.toLowerCase()+' by Admin.',type:'WORKDONE_REVIEW',relatedId:group,readAt:'',createdAt:now});}catch(e){logError_(e);}
  return {reviewed:true,decision,revisionGroupId:group,count:pending.length};
}

function create_(u,q){
  const k=module_(q.module);authorize_(u,k,'create');if(k==='time')ensureHeaders_(sheet_(KMMC.M.time.s),KMMC.M.time.h);if(k==='users')throw Error('Use createUser.');if(k==='documents')throw Error('Use uploadDocument to securely store files in Drive.');if(k==='messages'){if(u.role==='CLIENT')return createClientMessage_(u,q);throw Error('Use sendMessage to create a chat message.');}
  const r=sanitize_(k,q.record||{});ownership_(u,k,r,false);const now=iso_();r.id=uid_();r.createdAt=now;if(KMMC.M[k].h.includes('updatedAt'))r.updatedAt=now;
  if(k==='accounts'){validateAccount_(r);r.active=r.active||'ACTIVE';}
  if(k==='receipts'||k==='payments')throw Error('Use postReceipt / postPayment so the voucher and ledger remain consistent.');
  if(k==='tasks'){
    const lock=LockService.getScriptLock();lock.waitLock(10000);
    try{
      if(u.role==='EMPLOYEE'){
        const clientId=String(r.clientId||'');if(!clientId)throw Error('Select a client for this assignment.');
        const client=rows_('clients').find(c=>String(c.id)===clientId);
        if(!client)throw Error('Selected client does not exist.');
        r.employeeId=u.employeeId;r.createdBy=u.id;
      }
      const maxJob=rows_('tasks').reduce((max,t)=>{const m=String(t.jobNumber||'').match(/^Job-([0-9]+)$/i);return m?Math.max(max,Number(m[1])||0):max;},10000);
      r.jobNumber='Job-'+String(maxJob+1).padStart(5,'0');
      if(!r.status)r.status='OPEN';if(!r.priority)r.priority='NORMAL';if(!r.startDate)r.startDate=localDay_(new Date());
      append_(k,r);activity_(u,'CREATE',k,r.id,'');return publicRec_(k,r);
    }finally{lock.releaseLock();}
  }if(k==='leave'&&u.role==='EMPLOYEE'){r.status='PENDING';r.approvedBy='';}if(k==='invoices')invoiceMath_(r);if(k==='collections')collectionMath_(r);
  append_(k,r);activity_(u,'CREATE',k,r.id,'');return publicRec_(k,r);
}
function update_(u,q){
  const k=module_(q.module);authorize_(u,k,'update');if(k==='time')ensureHeaders_(sheet_(KMMC.M.time.s),KMMC.M.time.h);if(['users','activity','loginlog'].includes(k))throw Error('Use a dedicated action; editing disabled.');
  const old=rows_(k).find(x=>x.id===String(q.id));if(!old||!visible_(u,k,old))throw Error('Record not found/access denied.');
  if(k==='tasks'&&u.role==='EMPLOYEE'&&String(old.createdBy||'')!==String(u.id))throw Error('Only assignments created by you can be edited.');
  if(['receipts','payments','ledger','reimbursement'].includes(k))throw Error('Accounting vouchers and ledger records must be managed through dedicated accounting actions.');
  const patch=sanitize_(k,q.record||{});ownership_(u,k,patch,true);if(k==='time'&&u.role==='EMPLOYEE'&&String(old.publicationStatus||'PUBLISHED').toUpperCase()==='PUBLISHED'&&(Object.prototype.hasOwnProperty.call(q.record||{},'startTime')||Object.prototype.hasOwnProperty.call(q.record||{},'endTime')))throw Error('Published workdone timings are locked. Edit the worksheet and submit the revision for Admin approval.');const r=Object.assign({},old,patch,{id:old.id,createdAt:old.createdAt,updatedAt:iso_()});
  if(k==='accounts')validateAccount_(r);
  if(k==='invoices')invoiceMath_(r);write_(k,r.id,r);activity_(u,'UPDATE',k,r.id,'');return publicRec_(k,r);
}
function delete_(u,q){
  const k=module_(q.module);authorize_(u,k,'delete');if(['users','activity','loginlog','invoices','collections','expenses','documents','accounts','receipts','payments','ledger','reimbursement'].includes(k))throw Error('Deletion disabled for audit/financial records.');
  const r=rows_(k).find(x=>x.id===String(q.id));if(!r||!visible_(u,k,r))throw Error('Record not found/access denied.');
  if(k==='tasks'&&u.role==='EMPLOYEE'&&String(r.createdBy||'')!==String(u.id))throw Error('Only assignments created by you can be deleted.');
  if(k==='time'&&String(r.entryType||'').toUpperCase()==='BREAK')throw Error('Break time entries cannot be removed.');
  const sh=sheet_(KMMC.M[k].s),row=findRow_(sh,r.id);if(row>1)sh.deleteRow(row);activity_(u,'DELETE',k,r.id,'');return {deleted:true,id:r.id};
}
function authorize_(u,k,op){
  const d=KMMC.M[k],role=u.role;if(!d)throw Error('Unknown module.');
  if(isAdminRole_(role)){if(role==='OFFICE_ADMIN'&&['accounts','receipts','payments','vouchers','reports','accounting'].includes(k))throw Error('Accountant access is restricted to Super Admin and Developer.');}else if(!d.r.includes(role))throw Error('Role cannot access '+k+'.');
  if(d.ro&&op!=='read')throw Error('Read-only module.');
  if(role==='CLIENT'&&['update','delete'].includes(op))throw Error('Client edits are not allowed.');
  if(role==='CLIENT'&&['create'].includes(op)&&!['messages','documents'].includes(k))throw Error('Client cannot create this record.');
  if(role==='EMPLOYEE'&&k==='clients'&&op!=='read')throw Error('Only Admin can change client master.');
}
function visible_(u,k,r){
  if(isAdmin_(u)){if(u.role==='OFFICE_ADMIN'&&['users','activity','loginlog'].includes(k))return false;return true;}
  if(u.role==='CLIENT'){
    if(k==='clients')return String(r.id)===String(u.clientId);
    if(k==='users')return String(r.id)===String(u.id);
  if(k==='profileChanges')return String(r.employeeId)===String(u.employeeId);
  if(k==='supportTickets')return String(r.requesterUserId)===String(u.id);
    if(r.clientId!=null)return String(r.clientId)===String(u.clientId);
    return false;
  }
  if(k==='users')return String(r.id)===String(u.id);
  if(k==='profileChanges')return String(r.employeeId)===String(u.employeeId);
  if(k==='supportTickets')return String(r.requesterUserId)===String(u.id);
  if(k==='employees')return false;
  if(k==='messages')return String(r.fromUserId)===String(u.id)||String(r.toUserId)===String(u.id);
  if(k==='notifications')return String(r.userId)===String(u.id);
  if(k==='clients')return true;
  if(k==='tasks'||k==='time'||k==='workdone'||k==='attendance'||k==='leave')return String(r.employeeId)===String(u.employeeId);
  if(['invoices','collections','documents'].includes(k)){
    const c=rows_('clients').find(x=>x.id===r.clientId);if(!c)return false;if(k==='documents')return !!c.assignedEmployeeId&&String(c.assignedEmployeeId)===String(u.employeeId);return !c.assignedEmployeeId||String(c.assignedEmployeeId)===String(u.employeeId);
  }
  return true;
}
function ownership_(u,k,r,isUpdate){
  if(isAdmin_(u))return;
  if(u.role==='CLIENT'){
    if(r.clientId&&String(r.clientId)!==String(u.clientId))throw Error('Cannot access another client.');
    if(['messages','documents'].includes(k))r.clientId=u.clientId;
  }
  if(u.role==='EMPLOYEE'){
    if(['time','attendance','leave','workdone'].includes(k)){if(r.employeeId&&String(r.employeeId)!==String(u.employeeId))throw Error('Cannot edit another employee.');r.employeeId=u.employeeId;}
    if(k==='tasks'){if(r.employeeId&&String(r.employeeId)!==String(u.employeeId))throw Error('Cannot assign another employee.');if(!isUpdate)r.employeeId=u.employeeId;}
  }
}
function localDay_(d){return Utilities.formatDate(d||new Date(),'Asia/Kolkata','yyyy-MM-dd');}
function dateKey_(value){if(value instanceof Date)return Utilities.formatDate(value,'Asia/Kolkata','yyyy-MM-dd');const s=String(value==null?'':value).trim();if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s;const d=new Date(s);return Number.isNaN(d.getTime())?s.slice(0,10):Utilities.formatDate(d,'Asia/Kolkata','yyyy-MM-dd');}
function localClock_(d){return Utilities.formatDate(d||new Date(),'Asia/Kolkata','HH:mm:ss');}
function localIso_(d){return Utilities.formatDate(d||new Date(),'Asia/Kolkata',"yyyy-MM-dd'T'HH:mm:ssXXX");}
function ninePm_(day){return new Date(day+'T15:30:00.000Z');}
function secondsBetween_(a,b){const x=Date.parse(a),y=Date.parse(b);return Number.isFinite(x)&&Number.isFinite(y)?Math.max(0,Math.floor((y-x)/1000)):0;}
function openTimerSegments_(eid,day){const key=dateKey_(day);return rows_('time').filter(x=>String(x.employeeId)===String(eid)&&dateKey_(x.workDate)===key&&!x.endTime&&['WORK','BREAK'].includes(String(x.entryType).toUpperCase())).sort((a,b)=>String(b.startTime).localeCompare(String(a.startTime)));}
 function openTimerSegment_(eid,day){return openTimerSegments_(eid,day)[0]||null;}
 function enforceSingleOpenTimer_(u,day,now){const open=openTimerSegments_(u.employeeId,day);if(open.length>1){open.slice(1).forEach(r=>closeTimerSegment_(r,now,false));}return open[0]||null;}
function addTimerSegment_(u,type,now,previous){const taskId=String(previous&&(previous.taskId||previous.id)||''),task=taskId?rows_('tasks').find(x=>String(x.id)===taskId):null;const r={id:uid_(),employeeId:u.employeeId,taskId:taskId,clientId:String(previous&&previous.clientId||''),workDate:localDay_(now),entryType:type,jobNumber:String(previous&&previous.jobNumber||''),startTime:localIso_(now),endTime:'',minutes:0,seconds:0,description:type==='BREAK'?'Break timer':task?(task.title||task.description||'Assigned work'):'Unallotted Work',createdAt:iso_(),updatedAt:iso_()};append_('time',r);return r;}
function closeTimerSegment_(r,now,recordWorkdone=true){if(!r||r.endTime)return r;const end=localIso_(now),sec=secondsBetween_(r.startTime,end);r.endTime=end;r.seconds=sec;r.minutes=Math.round(sec/60);r.updatedAt=iso_();write_('time',r.id,r);if(recordWorkdone&&String(r.entryType||'').toUpperCase()==='WORK'){const task=rows_('tasks').find(x=>String(x.id)===String(r.taskId||''));const summary=task?(task.title||task.description||'Assigned work'):'Unallotted Work';append_('workdone',{id:uid_(),employeeId:r.employeeId,workDate:dateKey_(r.workDate),jobNumber:r.jobNumber||'',taskId:r.taskId||'',clientId:r.clientId||'',summary:summary,minutes:Math.max(0,Math.round(sec/60)),createdAt:iso_(),updatedAt:iso_()});}return r;}
function addTimerEvent_(u,type,now,previous){const r={id:uid_(),employeeId:u.employeeId,taskId:String(previous&&previous.taskId||''),clientId:String(previous&&previous.clientId||''),workDate:localDay_(now),entryType:type,jobNumber:String(previous&&previous.jobNumber||''),startTime:localIso_(now),endTime:localIso_(now),minutes:0,seconds:0,description:type.replaceAll('_',' ').toLowerCase(),createdAt:iso_(),updatedAt:iso_()};append_('time',r);return r;}
function closeAttendance_(att,now,auto){const day=dateKey_(att.workDate),open=openTimerSegments_(att.employeeId,day);if(open.length){closeTimerSegment_(open[0],now,true);if(auto){open[0].autoClosedAtNinePm=true;open[0].updatedAt=iso_();write_('time',open[0].id,open[0]);}}open.slice(1).forEach(r=>closeTimerSegment_(r,now,false));const last=rows_('time').filter(x=>String(x.employeeId)===String(att.employeeId)&&dateKey_(x.workDate)===day&&['WORK','BREAK'].includes(String(x.entryType).toUpperCase())).sort((a,b)=>String(b.startTime).localeCompare(String(a.startTime)))[0]||null;addTimerEvent_({employeeId:att.employeeId},'CLOCK_OUT',now,last);att.checkOut=localIso_(now);att.minutes=Math.round(secondsBetween_(att.checkIn,att.checkOut)/60);att.status=auto?'AUTO_CLOCK_OUT':'PRESENT';att.note=auto?'Automatically clocked out at 9:00 PM IST':'';att.updatedAt=iso_();write_('attendance',att.id,att);}
function reconcileAttendance_(eid,now){const day=localDay_(now);rows_('attendance').filter(x=>String(x.employeeId)===String(eid)&&!x.checkOut).forEach(att=>{const attDay=dateKey_(att.workDate);if(attDay<day)closeAttendance_(att,ninePm_(attDay),true);else if(attDay===day&&localClock_(now)>='21:00:00')closeAttendance_(att,ninePm_(day),true);});}
function clockIn_(u){if(!(isAdmin_(u)||u.role==='EMPLOYEE')||!u.employeeId)throw Error('Employee access required.');const lock=LockService.getScriptLock();lock.waitLock(10000);try{const now=new Date(),day=localDay_(now);if(localClock_(now)>='21:00:00')throw Error('Clock-in is closed after 9:00 PM IST.');reconcileAttendance_(u.employeeId,now);if(rows_('attendance').some(x=>String(x.employeeId)===String(u.employeeId)&&dateKey_(x.workDate)===day&&!x.checkOut))throw Error('Already clocked in.');const stale=openTimerSegments_(u.employeeId,day);if(stale.length)closeTimerSegment_(stale[0],now,true);stale.slice(1).forEach(x=>closeTimerSegment_(x,now,false));const r={id:uid_(),employeeId:u.employeeId,workDate:day,checkIn:localIso_(now),checkOut:'',minutes:0,status:'PRESENT',note:'',createdAt:iso_(),updatedAt:iso_()};append_('attendance',r);addTimerEvent_(u,'CLOCK_IN',now,null);addTimerSegment_(u,'WORK',now,null);activity_(u,'CLOCK_IN','attendance',r.id,r.checkIn);return r;}finally{lock.releaseLock();}}
function clockOut_(u){if(!(isAdmin_(u)||u.role==='EMPLOYEE')||!u.employeeId)throw Error('Employee access required.');const lock=LockService.getScriptLock();lock.waitLock(10000);try{const now=new Date();reconcileAttendance_(u.employeeId,now);const att=rows_('attendance').filter(x=>String(x.employeeId)===String(u.employeeId)&&!x.checkOut).sort((a,b)=>String(b.checkIn).localeCompare(String(a.checkIn)))[0];if(!att)throw Error('No open clock-in record.');closeAttendance_(att,now,false);activity_(u,'CLOCK_OUT','attendance',att.id,att.checkOut);return att;}finally{lock.releaseLock();}}
function timerStatus_(u){if(!(isAdmin_(u)||u.role==='EMPLOYEE')||!u.employeeId)throw Error('Employee access required.');const now=new Date(),day=localDay_(now);reconcileAttendance_(u.employeeId,now);const att=rows_('attendance').filter(x=>String(x.employeeId)===String(u.employeeId)&&dateKey_(x.workDate)===day&&!x.checkOut).sort((a,b)=>String(b.checkIn).localeCompare(String(a.checkIn)))[0]||null;let active=att?openTimerSegment_(u.employeeId,day):null;if(att){active=enforceSingleOpenTimer_(u,day,now);if(!active)active=addTimerSegment_(u,'WORK',now,null);}const logs=rows_('time').filter(x=>String(x.employeeId)===String(u.employeeId)&&dateKey_(x.workDate)===day);let workSeconds=0,breakSeconds=0;logs.forEach(x=>{const typ=String(x.entryType).toUpperCase();if(!['WORK','BREAK'].includes(typ))return;if(!x.endTime)return;const sec=Number(x.seconds)||secondsBetween_(x.startTime,x.endTime);if(typ==='WORK')workSeconds+=sec;else breakSeconds+=sec;});return {workDate:day,attendance:att,activeSegment:active,mode:active?String(active.entryType).toUpperCase():'OFF',workSeconds,breakSeconds,activeSeconds:active?secondsBetween_(active.startTime,localIso_(now)):0};}
function startBreak_(u){if(!(isAdmin_(u)||u.role==='EMPLOYEE')||!u.employeeId)throw Error('Employee access required.');const now=new Date(),day=localDay_(now);reconcileAttendance_(u.employeeId,now);if(!rows_('attendance').some(x=>String(x.employeeId)===String(u.employeeId)&&dateKey_(x.workDate)===day&&!x.checkOut))throw Error('Clock in before starting a break.');const open=openTimerSegment_(u.employeeId,day);if(!open||String(open.entryType).toUpperCase()!=='WORK')throw Error('Break can only start while work timer is running.');closeTimerSegment_(open,now);addTimerSegment_(u,'BREAK',now,open);addTimerEvent_(u,'BREAK_START',now,open);activity_(u,'BREAK_START','time',open.id,'');return timerStatus_(u);}
function stopBreak_(u){if(!(isAdmin_(u)||u.role==='EMPLOYEE')||!u.employeeId)throw Error('Employee access required.');const now=new Date(),day=localDay_(now);reconcileAttendance_(u.employeeId,now);if(!rows_('attendance').some(x=>String(x.employeeId)===String(u.employeeId)&&dateKey_(x.workDate)===day&&!x.checkOut))throw Error('Clock in before stopping a break.');const open=openTimerSegment_(u.employeeId,day);if(!open||String(open.entryType).toUpperCase()!=='BREAK')throw Error('No running break timer.');closeTimerSegment_(open,now);addTimerEvent_(u,'BREAK_STOP',now,open);addTimerSegment_(u,'WORK',now,open);activity_(u,'BREAK_STOP','time',open.id,'');return timerStatus_(u);}
function installAutoClockOutTrigger_(){const name='autoCloseSessionsAtNinePm';ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()===name).forEach(t=>ScriptApp.deleteTrigger(t));ScriptApp.newTrigger(name).timeBased().everyMinutes(5).create();}
function autoCloseSessionsAtNinePm(){const now=new Date();if(localClock_(now)<'21:00:00')return 'Before 9 PM IST.';const day=localDay_(now),open=rows_('attendance').filter(x=>!x.checkOut&&dateKey_(x.workDate)<=day);open.forEach(att=>closeAttendance_(att,ninePm_(dateKey_(att.workDate)),true));return 'Auto clock-out processed for '+open.length+' session(s).';}
function switchWorkToTask_(u,task){
  if(u.role!=='EMPLOYEE'||!u.employeeId)return;
  const now=new Date(),day=localDay_(now);
  if(!rows_('attendance').some(x=>String(x.employeeId)===String(u.employeeId)&&dateKey_(x.workDate)===day&&!x.checkOut))throw Error('Clock in before starting work on an assignment.');
  const open=enforceSingleOpenTimer_(u,day,now);
  if(open&&String(open.entryType).toUpperCase()==='BREAK')throw Error('Stop your break before starting an assignment.');
  const sameTask=open&&String(open.taskId||'')===String(task.id||'');
  if(open&&!sameTask)closeTimerSegment_(open,now);
  rows_('tasks').filter(x=>String(x.employeeId)===String(u.employeeId)&&String(x.id)!==String(task.id)&&String(x.status||'').toUpperCase()==='IN_PROGRESS').forEach(previous=>{
    previous.status='PAUSED';previous.updatedAt=iso_();write_('tasks',previous.id,previous);
    activity_(u,'TASK_AUTO_PAUSED','tasks',previous.id,'Paused because another assignment was started.');
  });
  if(!sameTask)addTimerSegment_(u,'WORK',now,task);
}
 function startTaskTimer_(u,q){if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');const lock=LockService.getScriptLock();lock.waitLock(10000);try{const task=rows_('tasks').find(x=>String(x.id)===String(q.id));if(!task||!visible_(u,'tasks',task)||String(task.employeeId)!==String(u.employeeId))throw Error('Assignment not found or not assigned to you.');const taskStatus=String(task.status||'').toUpperCase(),selfCreated=String(task.createdBy||'')===String(u.id);if(!['ACCEPTED','PAUSED','WORK_PAUSED'].includes(taskStatus)&&!(selfCreated&&['OPEN','PENDING','ASSIGNED'].includes(taskStatus)))throw Error('Accept this assignment before starting work.');if(task.clientId){const c=rows_('clients').find(x=>String(x.id)===String(task.clientId));if(!c)throw Error('The client linked to this assignment no longer exists.');ensureClientFolder_(task.clientId,u);}switchWorkToTask_(u,task);task.status='IN_PROGRESS';task.updatedAt=iso_();write_('tasks',task.id,task);activity_(u,'TASK_TIMER_START','tasks',task.id,task.jobNumber||task.title);return {task:task,timer:timerStatus_(u)};}finally{lock.releaseLock();}}
function taskTransition_(u,q){
  if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const task=rows_('tasks').find(x=>String(x.id)===String(q.id));
  if(!task||!visible_(u,'tasks',task)||String(task.employeeId)!==String(u.employeeId))throw Error('Task not found or not assigned to you.');
  const status=String(q.status||'').toUpperCase();
  if(!['PAUSED','ACCEPTED','COMPLETED'].includes(status))throw Error('Unsupported task transition.');
  const now=new Date(),day=localDay_(now),open=openTimerSegment_(u.employeeId,day);
  if(open&&String(open.taskId||'')===String(task.id))closeTimerSegment_(open,now);
  task.status=status;task.updatedAt=iso_();if(status==='COMPLETED')task.completedAt=iso_();else task.completedAt='';
  write_('tasks',task.id,task);activity_(u,'TASK_STATUS','tasks',task.id,status);
  return {task:task,timer:timerStatus_(u)};
}
function driveRoot_(){const id=PropertiesService.getScriptProperties().getProperty('KMMC_DOCUMENTS_FOLDER_ID');if(!id)throw Error('Set KMMC_DOCUMENTS_FOLDER_ID in Apps Script properties to the main Google Drive folder ID.');return DriveApp.getFolderById(id);}
function employeeDriveRoot_(u){
  driveCanAccess_(u);if(u.role!=='EMPLOYEE')return driveRoot_();
  const eid=String(u.employeeId||'').trim();if(!eid)throw Error('Your account is not linked to an employee record.');
  const employee=rows_('employees').find(x=>String(x.id)===eid),label=String(employee&&employee.name||u.name||u.username||'Employee').trim(),root=driveRoot_(),folderName='EMPLOYEE - '+eid+' - '+label;
  const it=root.getFoldersByName(folderName);return it.hasNext()?it.next():root.createFolder(folderName);
}
function driveFolderForUser_(u,id){
  if(!id)return employeeDriveRoot_(u);
  const folder=DriveApp.getFolderById(String(id));if(isAdmin_(u))return folder;
  const root=employeeDriveRoot_(u);let current=folder,depth=0;
  while(current&&depth++<30){if(current.getId()===root.getId())return folder;const parents=current.getParents();current=parents.hasNext()?parents.next():null;}
  throw Error('You can only access files and folders inside your My Files folder.');
}
function driveCanAccess_(u){if(!(isAdmin_(u)||u.role==='EMPLOYEE'))throw Error('Google Drive is available to Admin and Employee accounts only.');}
function driveList_(u,q){
  driveCanAccess_(u);const id=String(q.folderId||'').trim(),folder=driveFolderForUser_(u,id),items=[],query=String(q.search||'').trim().toLowerCase();
  const folders=folder.getFolders();while(folders.hasNext()){const f=folders.next();if(!query||f.getName().toLowerCase().includes(query))items.push({id:f.getId(),name:f.getName(),type:'FOLDER',mimeType:'application/vnd.google-apps.folder',url:f.getUrl(),updatedAt:f.getLastUpdated()?f.getLastUpdated().toISOString():''});}
  const files=folder.getFiles();while(files.hasNext()){const f=files.next();if(!query||f.getName().toLowerCase().includes(query))items.push({id:f.getId(),name:f.getName(),type:'FILE',mimeType:f.getMimeType(),url:f.getUrl(),downloadUrl:'https://drive.google.com/uc?export=download&id='+f.getId(),updatedAt:f.getLastUpdated()?f.getLastUpdated().toISOString():'',size:f.getSize()});}
  items.sort((a,b)=>a.type===b.type?a.name.localeCompare(b.name):a.type==='FOLDER'?-1:1);
  return {folderId:folder.getId(),folderName:folder.getName(),parentId:folder.getParents().hasNext()?folder.getParents().next().getId():'',items:items.slice(0,500)};
}
function driveCreate_(u,q){
  driveCanAccess_(u);const parent=driveFolderForUser_(u,String(q.folderId||'')),type=String(q.type||'FILE').toUpperCase(),name=String(q.name||'').trim().slice(0,180);if(!name)throw Error('Enter a folder or file name.');
  let item;if(type==='FOLDER')item=parent.createFolder(name);else{const mime=String(q.mimeType||'text/plain'),content=String(q.content||'');item=parent.createFile(Utilities.newBlob(content,mime,name));}
  activity_(u,'DRIVE_CREATE',type==='FOLDER'?'drive-folder':'drive-file',item.getId(),name);return {id:item.getId(),name:item.getName(),type:type,url:item.getUrl(),mimeType:type==='FILE'?item.getMimeType():'application/vnd.google-apps.folder'};
}
function driveUpload_(u,q){
  driveCanAccess_(u);const parent=driveFolderForUser_(u,String(q.folderId||'')),name=String(q.name||'').trim().slice(0,180),mime=String(q.mimeType||'application/octet-stream'),b64=String(q.base64Data||'');
  if(!name||!b64)throw Error('Choose a file to upload.');if(b64.length>8*1024*1024)throw Error('File is too large for portal upload (maximum about 6 MB).');
  const bytes=Utilities.base64Decode(b64),blob=Utilities.newBlob(bytes,mime,name),file=parent.createFile(blob);activity_(u,'DRIVE_UPLOAD','drive-file',file.getId(),name);
  return {id:file.getId(),name:file.getName(),url:file.getUrl(),downloadUrl:'https://drive.google.com/uc?export=download&id='+file.getId(),mimeType:file.getMimeType()};
}
function driveFileForUser_(u,id){const file=DriveApp.getFileById(String(id||''));if(isAdmin_(u))return file;const root=employeeDriveRoot_(u),parents=file.getParents();let allowed=false;while(parents.hasNext()){const p=parents.next();let current=p,depth=0;while(current&&depth++<30){if(current.getId()===root.getId()){allowed=true;break;}const pp=current.getParents();current=pp.hasNext()?pp.next():null;}if(allowed)break;}if(!allowed)throw Error('You can only access files inside your My Files folder.');return file;}
function driveRead_(u,q){
  driveCanAccess_(u);const file=driveFileForUser_(u,q.id),mime=file.getMimeType();
  if(!/^(text\/|application\/(json|xml|javascript|x-javascript))/.test(mime))return {id:file.getId(),name:file.getName(),mimeType:mime,url:file.getUrl(),editable:false,content:''};
  const content=file.getBlob().getDataAsString('UTF-8');if(content.length>500000)throw Error('This text file is too large to edit in the portal. Open it in Google Drive.');
  return {id:file.getId(),name:file.getName(),mimeType:mime,url:file.getUrl(),editable:true,content:content};
}
function driveSave_(u,q){
  driveCanAccess_(u);const id=String(q.id||''),file=driveFileForUser_(u,id);if(file.getMimeType()==='application/vnd.google-apps.folder')throw Error('Folders cannot be edited as file content. Rename the folder or create items inside it.');
  const mime=file.getMimeType();if(!/^(text\/|application\/(json|xml|javascript|x-javascript))/.test(mime))throw Error('This file type cannot be edited in the portal. Open it in Google Drive to edit it.');
  file.setContent(String(q.content||''));activity_(u,'DRIVE_EDIT','drive-file',id,file.getName());return {id:id,name:file.getName(),url:file.getUrl(),updatedAt:file.getLastUpdated().toISOString()};
}
function driveDelete_(u,q){driveCanAccess_(u);const id=String(q.id||''),type=String(q.type||'FILE').toUpperCase();if(type==='FOLDER'){const folder=driveFolderForUser_(u,id);if(folder.getId()===employeeDriveRoot_(u).getId())throw Error('The My Files root folder cannot be trashed.');folder.setTrashed(true);}else driveFileForUser_(u,id).setTrashed(true);activity_(u,'DRIVE_TRASH',type==='FOLDER'?'drive-folder':'drive-file',id,'Moved to Drive trash');return {deleted:true,id:id};}
function driveRename_(u,q){
  driveCanAccess_(u);const id=String(q.id||''),name=String(q.name||'').trim().slice(0,180);if(!name)throw Error('Enter a name.');let type=String(q.type||'FILE').toUpperCase(),item;if(type==='FOLDER'){item=driveFolderForUser_(u,id);if(u.role==='EMPLOYEE'&&item.getId()===employeeDriveRoot_(u).getId())throw Error('The My Files root folder cannot be renamed.');}else item=driveFileForUser_(u,id);item.setName(name);activity_(u,'DRIVE_RENAME',type==='FOLDER'?'drive-folder':'drive-file',id,name);return {id:id,name:item.getName(),url:item.getUrl(),type:type};
}
function listTransferEmployees_(u){
  if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const users=rows_('users'),accounts=new Map(users.filter(x=>x.role==='EMPLOYEE'&&x.status==='ACTIVE'&&x.employeeId).map(x=>[String(x.employeeId),x]));
  return rows_('employees')
    .filter(e=>String(e.id)!==String(u.employeeId)&&String(e.status||'ACTIVE').toUpperCase()==='ACTIVE'&&String(e.approvalStatus||'APPROVED').toUpperCase()==='APPROVED'&&accounts.has(String(e.id)))
    .map(e=>{const account=accounts.get(String(e.id));return {id:e.id,employeeCode:e.employeeCode||'',name:e.name||account.name||account.username||'Employee',designation:e.designation||''};})
    .sort((a,b)=>String(a.name).localeCompare(String(b.name)));
}
function transferTask_(u,q){
  if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const task=rows_('tasks').find(x=>String(x.id)===String(q.id));
    if(!task||!visible_(u,'tasks',task)||String(task.employeeId)!==String(u.employeeId))throw Error('Assignment not found or not assigned to you.');
    const status=String(task.status||'').toUpperCase();
    if(!['OPEN','PENDING','ASSIGNED'].includes(status))throw Error('Only a new assignment that has not been accepted or started can be transferred.');
    const targetId=String(q.employeeId||'').trim();
    if(!targetId||targetId===String(u.employeeId))throw Error('Select another employee for transfer.');
    const target=rows_('employees').find(e=>String(e.id)===targetId&&String(e.status||'ACTIVE').toUpperCase()==='ACTIVE'&&String(e.approvalStatus||'APPROVED').toUpperCase()==='APPROVED');
    if(!target)throw Error('The selected employee is not active or approved.');
    const targetUser=rows_('users').find(x=>x.role==='EMPLOYEE'&&String(x.employeeId)===targetId&&x.status==='ACTIVE');
    if(!targetUser)throw Error('The selected employee does not have an active portal account.');
    const previousEmployeeId=String(task.employeeId);
    task.employeeId=target.id;task.status='ASSIGNED';task.updatedAt=iso_();
    write_('tasks',task.id,task);
    activity_(u,'TASK_TRANSFERRED','tasks',task.id,'Transferred '+(task.jobNumber||task.title||task.id)+' from '+previousEmployeeId+' to '+(target.employeeCode||target.name||target.id));
    return {task:task,employee:{id:target.id,employeeCode:target.employeeCode||'',name:target.name||targetUser.name||targetUser.username||''}};
  }finally{lock.releaseLock();}
}
function setTaskStatus_(u,q){
  if(!(isAdmin_(u)||u.role==='EMPLOYEE'))throw Error('Employee access required.');
  const r=rows_('tasks').find(x=>String(x.id)===String(q.id));
  if(!r||!visible_(u,'tasks',r))throw Error('Task not found/access denied.');
  if(u.role==='EMPLOYEE'&&String(r.employeeId)!==String(u.employeeId))throw Error('Task is not assigned to you.');
  if(u.role==='EMPLOYEE'&&String(r.cancellationStatus||'').toUpperCase()==='APPROVED')throw Error('Admin has approved this cancellation. The task can no longer be moved back.');
  const status=String(q.status||'').toUpperCase();
  if(!['ASSIGNED','ACCEPTED','IN_PROGRESS','PAUSED','TRANSFERRED','COMPLETED','CANCELLED','WAITING_FOR_CLIENT_CONFIRMATION'].includes(status))throw Error('Invalid task status.');
  if(u.role==='EMPLOYEE'){
    const now=new Date(),day=localDay_(now);
    if(status==='IN_PROGRESS'){
      reconcileAttendance_(u.employeeId,now);
      if(!rows_('attendance').some(a=>String(a.employeeId)===String(u.employeeId)&&dateKey_(a.workDate)===day&&!a.checkOut))throw Error('Clock in before starting work on an assignment.');
      if(r.clientId){const client=rows_('clients').find(c=>String(c.id)===String(r.clientId)&&(!c.assignedEmployeeId||String(c.assignedEmployeeId)===String(u.employeeId)));if(!client)throw Error('Client is not assigned or accessible to you.');ensureClientFolder_(r.clientId);}
      switchWorkToTask_(u,r);
    }else{
      const open=openTimerSegment_(u.employeeId,day);
      if(open&&String(open.taskId||'')===String(r.id))closeTimerSegment_(open,now);
    }
  }
  r.status=status;r.updatedAt=iso_();
  if(status==='COMPLETED')r.completedAt=iso_();else r.completedAt='';
  write_('tasks',r.id,r);activity_(u,'TASK_STATUS','tasks',r.id,status);return r;
}
function setTaskDueToday_(u,q){
  if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const r=rows_('tasks').find(x=>String(x.id)===String(q.id));
  if(!r||!visible_(u,'tasks',r)||String(r.employeeId)!==String(u.employeeId))throw Error('Task is not assigned to you.');
  if(['COMPLETED','CANCELLED','SUBMITTED_FOR_VERIFICATION'].includes(String(r.status||'').toUpperCase()))throw Error('This task cannot be rescheduled.');
  const now=new Date(),open=openTimerSegment_(u.employeeId,localDay_(now));
  if(open&&String(open.taskId||'')===String(r.id)){
    closeTimerSegment_(open,now);
    if(String(r.status||'').toUpperCase()==='IN_PROGRESS')r.status='PAUSED';
  }
  r.dueDate=localDay_(now);r.updatedAt=iso_();write_('tasks',r.id,r);
  activity_(u,'TASK_DUE_TODAY','tasks',r.id,r.jobNumber||r.title);return r;
}
function setTaskDueTomorrow_(u,q){
  if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const r=rows_('tasks').find(x=>String(x.id)===String(q.id));
  if(!r||!visible_(u,'tasks',r)||String(r.employeeId)!==String(u.employeeId))throw Error('Task is not assigned to you.');
  if(['COMPLETED','CANCELLED','SUBMITTED_FOR_VERIFICATION'].includes(String(r.status||'').toUpperCase()))throw Error('This task cannot be rescheduled.');
  const now=new Date(),day=localDay_(now),due=localDay_(new Date(now.getTime()+86400000)),open=openTimerSegment_(u.employeeId,day);
  if(open&&String(open.taskId||'')===String(r.id)){closeTimerSegment_(open,now);if(String(r.status||'').toUpperCase()==='IN_PROGRESS')r.status='PAUSED';}
  r.dueDate=due;r.updatedAt=iso_();write_('tasks',r.id,r);activity_(u,'TASK_DUE_TOMORROW','tasks',r.id,r.jobNumber||r.title);return r;
}
function submitTaskCancellation_(u,q){
  if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  ensureHeaders_(sheet_(KMMC.M.tasks.s),KMMC.M.tasks.h);
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const task=rows_('tasks').find(x=>String(x.id)===String(q.id));
    if(!task||!visible_(u,'tasks',task)||String(task.employeeId)!==String(u.employeeId))throw Error('Assignment not found or not assigned to you.');
    if(['COMPLETED','CANCELLED','SUBMITTED_FOR_VERIFICATION'].includes(String(task.status||'').toUpperCase()))throw Error('This assignment cannot be submitted for cancellation.');
    if(String(task.cancellationStatus||'').toUpperCase()==='PENDING')throw Error('A cancellation request is already awaiting Admin approval.');
    const now=iso_(),reason=String(q.reason||'').trim().slice(0,500);
    task.cancellationStatus='PENDING';task.cancellationRequestedAt=now;task.cancellationRequestedBy=u.employeeId;task.cancellationReason=reason;task.updatedAt=now;
    write_('tasks',task.id,task);activity_(u,'TASK_CANCELLATION_REQUESTED','tasks',task.id,task.jobNumber||task.title);
    rows_('users').filter(a=>isAdmin_(a)&&String(a.status||'ACTIVE').toUpperCase()==='ACTIVE').forEach(a=>{try{rawAppend_('DB_NOTIFICATIONS',{id:uid_(),userId:a.id,title:'Task cancellation approval required',message:String(u.name||u.username)+' requested cancellation of '+String(task.jobNumber||task.title||'an assignment')+'.',type:'TASK_CANCELLATION_APPROVAL',relatedId:task.id,readAt:'',createdAt:now});}catch(e){logError_(e);}});
    return {submitted:true,cancellationStatus:'PENDING',task:publicRec_('tasks',task)};
  }finally{lock.releaseLock();}
}
function reviewTaskCancellation_(admin,q){
  needAdmin_(admin);
  ensureHeaders_(sheet_(KMMC.M.tasks.s),KMMC.M.tasks.h);
  const id=String(q.id||''),decision=String(q.decision||'').toUpperCase(),note=String(q.reason||'').trim().slice(0,500);
  if(!id||!['APPROVE','REJECT'].includes(decision))throw Error('Select a task and a valid approval decision.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const task=rows_('tasks').find(x=>String(x.id)===id);
    if(!task||String(task.cancellationStatus||'').toUpperCase()!=='PENDING')throw Error('This cancellation request is no longer awaiting approval.');
    const now=iso_();task.cancellationStatus=decision==='APPROVE'?'APPROVED':'REJECTED';task.cancellationReviewNote=note;task.cancellationReviewedAt=now;task.cancellationReviewedBy=admin.id;
    if(decision==='APPROVE'){task.status='CANCELLED';task.completedAt='';}
    task.updatedAt=now;write_('tasks',task.id,task);activity_(admin,decision+'_TASK_CANCELLATION','tasks',task.id,task.jobNumber||task.title);
    const employee=rows_('users').find(x=>String(x.role)==='EMPLOYEE'&&String(x.employeeId)===String(task.employeeId));
    if(employee)try{rawAppend_('DB_NOTIFICATIONS',{id:uid_(),userId:employee.id,title:'Task cancellation '+(decision==='APPROVE'?'approved':'rejected'),message:'Your cancellation request for '+String(task.jobNumber||task.title||'the assignment')+' was '+(decision==='APPROVE'?'approved. The task is now cancelled.':'rejected.')+(note?' Admin note: '+note:''),type:'TASK_CANCELLATION',relatedId:task.id,readAt:'',createdAt:now});}catch(e){logError_(e);}
    return {task:publicRec_('tasks',task),decision};
  }finally{lock.releaseLock();}
}
function withdrawTaskCancellation_(u,q){
  if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  ensureHeaders_(sheet_(KMMC.M.tasks.s),KMMC.M.tasks.h);
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const task=rows_('tasks').find(x=>String(x.id)===String(q.id));
    if(!task||!visible_(u,'tasks',task)||String(task.employeeId)!==String(u.employeeId))throw Error('Assignment not found or not assigned to you.');
    if(String(task.cancellationStatus||'').toUpperCase()!=='PENDING')throw Error('Only a cancellation request awaiting Admin approval can be withdrawn.');
    const now=iso_();task.cancellationStatus='WITHDRAWN';task.cancellationWithdrawnAt=now;task.cancellationWithdrawnBy=u.employeeId;task.cancellationReviewNote='Withdrawn by employee before Admin decision.';task.status='PAUSED';task.completedAt='';task.updatedAt=now;
    write_('tasks',task.id,task);activity_(u,'WITHDRAW_TASK_CANCELLATION','tasks',task.id,task.jobNumber||task.title);
    rows_('users').filter(a=>isAdmin_(a)&&String(a.status||'ACTIVE').toUpperCase()==='ACTIVE').forEach(a=>{try{rawAppend_('DB_NOTIFICATIONS',{id:uid_(),userId:a.id,title:'Task cancellation request withdrawn',message:String(u.name||u.username)+' withdrew the cancellation request for '+String(task.jobNumber||task.title||'an assignment')+'. The task has returned to Pending Task.',type:'TASK_CANCELLATION_WITHDRAWN',relatedId:task.id,readAt:'',createdAt:now});}catch(e){logError_(e);}});
    return {withdrawn:true,task:publicRec_('tasks',task)};
  }finally{lock.releaseLock();}
}
function submitTaskForVerification_(u,q){
  if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const task=rows_('tasks').find(x=>String(x.id)===String(q.id));
    if(!task||!visible_(u,'tasks',task)||String(task.employeeId)!==String(u.employeeId))throw Error('Assignment not found or not assigned to you.');
    const current=String(task.status||'').toUpperCase();
    if(!['IN_PROGRESS','PAUSED','WORK_PAUSED'].includes(current))throw Error('Only an assignment that has been started can be submitted for verification.');
    const now=new Date(),day=localDay_(now),open=openTimerSegment_(u.employeeId,day);
    if(open&&String(open.taskId||'')===String(task.id))closeTimerSegment_(open,now);
    task.status='SUBMITTED_FOR_VERIFICATION';task.verificationStatus='PENDING';task.submittedForVerificationAt=iso_();task.verificationNote='';task.updatedAt=iso_();
    write_('tasks',task.id,task);activity_(u,'TASK_SUBMITTED_FOR_VERIFICATION','tasks',task.id,task.jobNumber||task.title);
    return {task:task,timer:timerStatus_(u)};
  }finally{lock.releaseLock();}
}

function reviewTaskVerification_(admin,q){
  needAdmin_(admin);
  const id=String(q.id||''),decision=String(q.decision||'').toUpperCase(),note=String(q.reason||'').trim().slice(0,500);
  if(!id||!['APPROVE','REJECT'].includes(decision))throw Error('Select a task and a valid approval decision.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const task=rows_('tasks').find(x=>String(x.id)===id);
    if(!task)throw Error('Task was not found.');
    if(String(task.status||'').toUpperCase()!=='SUBMITTED_FOR_VERIFICATION'||String(task.verificationStatus||'PENDING').toUpperCase()!=='PENDING')throw Error('This task is no longer awaiting verification.');
    const now=iso_();
    task.verificationStatus=decision==='APPROVE'?'APPROVED':'REJECTED';
    task.verificationNote=note;
    task.verifiedAt=now;
    task.verifiedBy=admin.id;
    task.status=decision==='APPROVE'?'COMPLETED':'IN_PROGRESS';
    if(decision==='APPROVE')task.completedAt=now;
    else task.completedAt='';
    task.updatedAt=now;write_('tasks',task.id,task);
    activity_(admin,decision+'_TASK_VERIFICATION','tasks',task.id,task.jobNumber||task.title);
    const employee=rows_('users').find(x=>String(x.role)==='EMPLOYEE'&&String(x.employeeId)===String(task.employeeId));
    if(employee)try{rawAppend_('DB_NOTIFICATIONS',{id:uid_(),userId:employee.id,title:'Task verification '+(decision==='APPROVE'?'approved':'returned'),message:'Your task '+String(task.jobNumber||task.title||'')+' was '+(decision==='APPROVE'?'verified and completed':'returned for further work')+'.'+(note?' Admin note: '+note:''),type:'TASK_VERIFICATION',relatedId:task.id,readAt:'',createdAt:now});}catch(e){logError_(e);}
    return {task:publicRec_('tasks',task),decision};
  }finally{lock.releaseLock();}
}
function adminApprovals_(admin){
  needAdmin_(admin);
  const employees=rows_('employees'),users=rows_('users'),tasks=rows_('tasks'),leave=rows_('leave'),time=rows_('time');
  const employeeName=id=>{const e=employees.find(x=>String(x.id)===String(id));return e?String(e.name||e.employeeCode||id):String(id||'Unknown employee');};
  const pendingWorkdone=new Map();
  time.filter(x=>String(x.publicationStatus||'').toUpperCase()==='PENDING_APPROVAL'&&String(x.revisionGroupId||'')).forEach(x=>{
    const key=String(x.revisionGroupId),g=pendingWorkdone.get(key)||{revisionGroupId:key,employeeId:String(x.employeeId||''),employeeName:employeeName(x.employeeId),workDate:String(x.workDate||''),count:0,submittedAt:String(x.logTime||x.updatedAt||x.createdAt||'')};
    g.count++;if(String(x.logTime||x.updatedAt||x.createdAt||'')>g.submittedAt)g.submittedAt=String(x.logTime||x.updatedAt||x.createdAt||'');pendingWorkdone.set(key,g);
  });
  const pendingEmployees=employees.filter(x=>String(x.approvalStatus||'APPROVED').toUpperCase()==='PENDING_APPROVAL').map(x=>publicRec_('employees',x));
  const pendingTasks=tasks.filter(x=>String(x.status||'').toUpperCase()==='SUBMITTED_FOR_VERIFICATION'&&String(x.verificationStatus||'PENDING').toUpperCase()==='PENDING').map(x=>Object.assign(publicRec_('tasks',x),{employeeName:employeeName(x.employeeId)}));
  const cancellationTasks=tasks.filter(x=>String(x.cancellationStatus||'').toUpperCase()==='PENDING').map(x=>Object.assign(publicRec_('tasks',x),{employeeName:employeeName(x.employeeId)}));
  const pendingLeave=leave.filter(x=>String(x.status||'PENDING').toUpperCase()==='PENDING').map(x=>Object.assign(publicRec_('leave',x),{employeeName:employeeName(x.employeeId)}));
  return {employees:pendingEmployees,workdone:Array.from(pendingWorkdone.values()),tasks:pendingTasks,cancellations:cancellationTasks,leave:pendingLeave,counts:{employees:pendingEmployees.length,workdone:pendingWorkdone.size,tasks:pendingTasks.length,cancellations:cancellationTasks.length,leave:pendingLeave.length,total:pendingEmployees.length+pendingWorkdone.size+pendingTasks.length+cancellationTasks.length+pendingLeave.length}};
}

function serviceRequestHistory_(u){
  if(!u||!(isAdmin_(u)||['EMPLOYEE','CLIENT'].includes(String(u.role||''))))throw Error('Access denied.');
  const allowed=(module,row)=>{
    if(isAdmin_(u))return true;
    if(module==='supportTickets')return String(row.requesterUserId||'')===String(u.id);
    if(module==='profileChanges')return u.role==='EMPLOYEE'&&String(row.employeeId||'')===String(u.employeeId);
    if(u.role==='EMPLOYEE')return ['tasks','time','leave'].includes(module)&&String(row.employeeId||'')===String(u.employeeId);
    if(u.role==='CLIENT')return module==='tasks'&&String(row.clientId||'')===String(u.clientId);
    return false;
  };
  const employees=rows_('employees'),users=rows_('users'),activity=rows_('activity');
  const employeeName=id=>{const e=employees.find(x=>String(x.id)===String(id));return String(e&&e.name||id||'Unknown');};
  const reviewerName=id=>{const a=users.find(x=>String(x.id)===String(id));return String(a&&(a.name||a.username)||id||'—');};
  const workdoneDecisions=activity.filter(x=>String(x.module)==='time'&&/^(APPROVE|REJECT)_WORKDONE_REVISION$/.test(String(x.action||'')));
  const tickets=rows_('supportTickets').filter(x=>allowed('supportTickets',x)).map(x=>({id:x.id,requestNo:x.ticketNo||'',service:'Support',subject:x.subject||'',requesterName:x.requesterName||'',employeeId:x.employeeId||'',status:String(x.status||'OPEN').toUpperCase(),submittedAt:x.createdAt||'',reviewedAt:x.updatedAt||'',reviewer:x.assignedTo||'',remarks:x.adminResponse||'',priority:x.priority||'NORMAL',category:x.category||'',description:x.description||'',attachmentUrl:x.attachmentUrl||''}));
  const profiles=rows_('profileChanges').filter(x=>allowed('profileChanges',x)).map(x=>{let changes={};try{changes=JSON.parse(x.changesJson||'{}');}catch(ignore){}return {id:x.id,requestNo:x.id,service:'Profile',subject:'Profile details / photo update',requesterName:x.employeeName||employeeName(x.employeeId),employeeId:x.employeeId||'',status:String(x.status||'PENDING').toUpperCase(),submittedAt:x.submittedAt||'',reviewedAt:x.reviewedAt||'',reviewer:reviewerName(x.reviewedBy),remarks:x.reviewNote||'',details:changes,hasPhoto:!!x.photoFileId};});
  const tasks=rows_('tasks').filter(x=>allowed('tasks',x)).map(x=>({id:x.id,requestNo:x.jobNumber||x.id,service:'Task / Work Assignment',subject:x.title||x.description||'Task assignment',requesterName:employeeName(x.employeeId),employeeId:x.employeeId||'',status:String(x.verificationStatus||'').toUpperCase()==='PENDING'&&String(x.status||'').toUpperCase()==='SUBMITTED_FOR_VERIFICATION'?'PENDING_APPROVAL':String(x.verificationStatus||x.status||'OPEN').toUpperCase(),submittedAt:x.submittedForVerificationAt||x.createdAt||'',reviewedAt:x.verifiedAt||'',reviewer:reviewerName(x.verifiedBy),remarks:x.verificationNote||'',taskStatus:x.status||'',dueDate:x.dueDate||''}));
  const workdone=rows_('time').filter(x=>allowed('time',x)&&String(x.revisionGroupId||'')).reduce((out,x)=>{
    const id=String(x.revisionGroupId),item=out[id]||{id,requestNo:id,service:'Workdone',subject:'Workdone revision · '+String(x.workDate||''),requesterName:employeeName(x.employeeId),employeeId:x.employeeId||'',status:String(x.publicationStatus||'PENDING_APPROVAL').toUpperCase(),submittedAt:x.logTime||x.createdAt||'',reviewedAt:'',reviewer:'',remarks:'',workDate:x.workDate||'',lineCount:0};
    item.lineCount++;if(String(x.updatedAt||'')>String(item.reviewedAt||''))item.reviewedAt=x.updatedAt||'';if(String(x.publicationStatus||'').toUpperCase()==='PENDING_APPROVAL')item.status='PENDING_APPROVAL';else if(item.status!=='PENDING_APPROVAL')item.status=String(x.publicationStatus||item.status).toUpperCase();out[id]=item;return out;
  },{});
  workdoneDecisions.forEach(a=>{const item=workdone[String(a.recordId)];if(item){item.reviewedAt=a.createdAt||item.reviewedAt;item.reviewer=a.username||'Admin';item.remarks=String(a.details||'').replace(/^\d+ line\(s\)$/,'');}});
  const leave=rows_('leave').filter(x=>allowed('leave',x)).map(x=>({id:x.id,requestNo:x.id,service:'Leave',subject:String(x.leaveType||'Leave')+' · '+String(x.fromDate||'')+' to '+String(x.toDate||''),requesterName:employeeName(x.employeeId),employeeId:x.employeeId||'',status:String(x.status||'PENDING').toUpperCase(),submittedAt:x.createdAt||'',reviewedAt:x.updatedAt||'',reviewer:reviewerName(x.approvedBy),remarks:x.reason||''}));
  const all=[...tickets,...profiles,...tasks,...Object.values(workdone),...leave].sort((a,b)=>String(b.submittedAt||'').localeCompare(String(a.submittedAt||'')));
  return {items:all,tickets,profiles,tasks,workdone:Object.values(workdone),leave,counts:{total:all.length,pending:all.filter(x=>['PENDING','PENDING_APPROVAL','OPEN','IN_PROGRESS','WAITING_FOR_USER'].includes(x.status)).length}};
}
function taskStatus_(u,q,status){
  const r=rows_('tasks').find(x=>x.id===String(q.id));if(!r||!visible_(u,'tasks',r))throw Error('Task not found/access denied.');
  if(u.role==='EMPLOYEE'&&String(r.employeeId)!==String(u.employeeId))throw Error('Task is not assigned to you.');
  r.status=status;r.updatedAt=iso_();if(status==='COMPLETED')r.completedAt=iso_();if(status==='IN_PROGRESS'&&u.role==='EMPLOYEE'){const now=new Date(),day=localDay_(now);reconcileAttendance_(u.employeeId,now);if(!rows_('attendance').some(a=>String(a.employeeId)===String(u.employeeId)&&dateKey_(a.workDate)===day&&!a.checkOut))throw Error('Clock in before starting work on an assignment.');if(r.clientId){const client=rows_('clients').find(c=>String(c.id)===String(r.clientId)&&(!c.assignedEmployeeId||String(c.assignedEmployeeId)===String(u.employeeId)));if(!client)throw Error('Client is not assigned or accessible to you.');ensureClientFolder_(r.clientId);}switchWorkToTask_(u,r);}write_('tasks',r.id,r);return r;
}
function uploadDoc_(u,q){
  authorize_(u,'documents','create');const parentId=PropertiesService.getScriptProperties().getProperty('KMMC_DOCUMENTS_FOLDER_ID');if(!parentId)throw Error('Set KMMC_DOCUMENTS_FOLDER_ID to the provided Google Drive parent folder ID in Script Properties.');if(u.role==='CLIENT'&&String(q.category||'GENERAL')!=='COLLECTION_SCREENSHOT')throw Error('Client document uploads are not enabled. Please contact your assigned employee.');
  const name=String(q.name||'document').slice(0,180),mime=String(q.mimeType||'application/octet-stream'),b64=String(q.base64Data||'');if(!b64||b64.length>8*1024*1024)throw Error('File required; max encoded size is about 8 MB.');
  const category=String(q.category||'GENERAL'),clientId=String(q.clientId||u.clientId||'');if(u.role==='CLIENT'&&clientId!==String(u.clientId))throw Error('Client access denied.');
  let folder,client=null,majorHead='',year='',month='',folderUrl='';
  if(category==='COLLECTION_SCREENSHOT'){folder=DriveApp.getFolderById(parentId);}else{
    if(!clientId)throw Error('Select a client before uploading.');client=rows_('clients').find(x=>String(x.id)===clientId);if(!client)throw Error('Client not found.');
    const assignedEmployeeId=String(client.assignedEmployeeId||'').trim();if(u.role==='EMPLOYEE'&&assignedEmployeeId&&assignedEmployeeId!==String(u.employeeId))throw Error('You can upload documents only for a client assigned to you.');
    const taskId=String(q.taskId||'');if(!taskId)throw Error('Select an assigned task that has been started before uploading client documents.');
    const task=rows_('tasks').find(x=>String(x.id)===taskId);if(!task||String(task.clientId)!==clientId)throw Error('Selected task does not belong to this client.');
    if(u.role==='EMPLOYEE'&&String(task.employeeId)!==String(u.employeeId))throw Error('This task is not assigned to you.');
    if(!['IN_PROGRESS','PAUSED','COMPLETED'].includes(String(task.status||'').toUpperCase()))throw Error('Start the assigned task before uploading documents.');
    majorHead=String(q.majorHead||'').trim();if(!majorHead)throw Error('Select a Major Head.');year=String(q.year||'').trim();month=String(q.month||'').trim();
    if(year&&!/^20\d{2}$/.test(year))throw Error('Year must be a valid four-digit year.');if(month&&!/^(0[1-9]|1[0-2])$/.test(month))throw Error('Select a valid month.');
    folder=getOrCreateChildFolder_(ensureClientFolder_(clientId),majorHead);if(year)folder=getOrCreateChildFolder_(folder,year);if(month)folder=getOrCreateChildFolder_(folder,month);folderUrl=folder.getUrl();
  }
  const blob=Utilities.newBlob(Utilities.base64Decode(b64.replace(/^data:[^,]*,/,'')),mime,name),f=folder.createFile(blob);
  const r={id:uid_(),clientId,employeeId:String(q.employeeId||u.employeeId||''),taskId:String(q.taskId||''),invoiceId:String(q.invoiceId||''),name,mimeType:mime,driveFileId:f.getId(),driveUrl:f.getUrl(),downloadUrl:'https://drive.google.com/uc?export=download&id='+f.getId(),folderUrl,pan:client?String(client.pan||''):'',majorHead,year,month,category,visibility:String(q.visibility||'PRIVATE'),uploadedBy:u.id,createdAt:iso_()};append_('documents',r);activity_(u,'UPLOAD','documents',r.id,name);return r;
}
function ensureClientDocumentationRoot_(){const parentId=PropertiesService.getScriptProperties().getProperty('KMMC_DOCUMENTS_FOLDER_ID');if(!parentId)throw Error('Set KMMC_DOCUMENTS_FOLDER_ID in Script Properties.');return getOrCreateChildFolder_(DriveApp.getFolderById(parentId),'Client Documentation');}
function getOrCreateChildFolder_(parent,name){const clean=String(name||'').replace(/[\\/:*?"<>|]/g,'-').trim().slice(0,120)||'General';const it=parent.getFoldersByName(clean);return it.hasNext()?it.next():parent.createFolder(clean);}
function ensureClientFolder_(clientId,u){const client=rows_('clients').find(x=>String(x.id)===String(clientId));if(!client)throw Error('Client not found.');const assigned=String(client.assignedEmployeeId||''),employeeUser=u&&u.role==='EMPLOYEE'?u:null;if(employeeUser&&assigned&&assigned!==String(employeeUser.employeeId))throw Error('Client is assigned to another employee.');const parent=employeeUser?employeeDriveRoot_(employeeUser):(assigned?employeeDriveRoot_({role:'EMPLOYEE',employeeId:assigned,name:''}):ensureClientDocumentationRoot_());if(client.driveFolderId){try{const existing=DriveApp.getFolderById(client.driveFolderId),parents=existing.getParents();while(parents.hasNext()){if(parents.next().getId()===parent.getId())return existing;}}catch(e){}}const folder=getOrCreateChildFolder_(parent,String(client.clientCode||client.id)+' - '+String(client.name||'Client'));client.driveFolderId=folder.getId();client.driveFolderUrl=folder.getUrl();client.updatedAt=iso_();write_('clients',client.id,client);activity_({id:'SYSTEM',username:'SYSTEM',role:'SYSTEM'},'CREATE_CLIENT_FOLDER','clients',client.id,folder.getName());return folder;}
function chatContacts_(u){if(!(isAdmin_(u)||u.role==='EMPLOYEE'))throw Error('Employee/Admin access required.');return rows_('users').filter(x=>(isAdminRole_(x.role)||String(x.role)==='EMPLOYEE')&&String(x.status||'ACTIVE').toUpperCase()==='ACTIVE'&&String(x.id)!==String(u.id)).map(x=>({id:x.id,name:x.name||x.username,role:x.role,username:x.username}));}
function getMessages_(u,q){if(!(isAdmin_(u)||u.role==='EMPLOYEE'))throw Error('Employee/Admin access required.');let a=rows_('messages').filter(x=>isAdmin_(u)||String(x.fromUserId)===String(u.id)||String(x.toUserId)===String(u.id));const peer=String(q.withUserId||'');if(peer)a=a.filter(x=>(String(x.fromUserId)===String(u.id)&&String(x.toUserId)===peer)||(String(x.toUserId)===String(u.id)&&String(x.fromUserId)===peer));a.sort((x,y)=>String(x.createdAt).localeCompare(String(y.createdAt)));const users=rows_('users'),name=id=>{const x=users.find(v=>String(v.id)===String(id));return x?(x.name||x.username):String(id);};return a.slice(-300).map(x=>{const out=publicRec_('messages',x);if(isAdmin_(u)&&q.all){out.fromName=name(x.fromUserId);out.toName=name(x.toUserId);}return out;});}
function createClientMessage_(u,q){const x=q.record||{},to=String(x.toUserId||'');const recipient=rows_('users').find(v=>String(v.id)===to&&isAdmin_(v)&&String(v.status||'ACTIVE').toUpperCase()==='ACTIVE');if(!recipient)throw Error('Select a valid admin recipient.');const message=String(x.message||'').trim();if(!message)throw Error('Message cannot be empty.');const r={id:uid_(),fromUserId:u.id,toUserId:to,clientId:u.clientId,subject:String(x.subject||'Client query').slice(0,180),message:message.slice(0,4000),status:'SENT',createdAt:iso_(),readAt:''};append_('messages',r);rawAppend_('DB_NOTIFICATIONS',{id:uid_(),userId:to,title:'New client message from '+String(u.name||u.username),message:message.slice(0,500),type:'CLIENT_MESSAGE',relatedId:r.id,readAt:'',createdAt:iso_()});return publicRec_('messages',r);}
function sendMessage_(u,q){if(!(isAdmin_(u)||u.role==='EMPLOYEE'))throw Error('Employee/Admin access required.');const to=String(q.toUserId||'');if(!to||to===String(u.id))throw Error('Select another employee or admin.');const recipient=rows_('users').find(x=>String(x.id)===to&&(isAdminRole_(x.role)||String(x.role)==='EMPLOYEE')&&String(x.status||'ACTIVE').toUpperCase()==='ACTIVE');if(!recipient)throw Error('Recipient not found or inactive.');const message=String(q.message||'').trim();if(!message)throw Error('Message cannot be empty.');if(message.length>4000)throw Error('Message must be 4,000 characters or fewer.');const r={id:uid_(),fromUserId:u.id,toUserId:to,clientId:'',subject:'Chat',message,status:'SENT',createdAt:iso_(),readAt:''};append_('messages',r);rawAppend_('DB_NOTIFICATIONS',{id:uid_(),userId:to,title:'New message from '+String(u.name||u.username),message:message.slice(0,500),type:'CHAT_MESSAGE',relatedId:r.id,readAt:'',createdAt:iso_()});activity_(u,'SEND_MESSAGE','messages',r.id,'to:'+to);return publicRec_('messages',r);}
function markMessagesRead_(u,q){if(!(isAdmin_(u)||u.role==='EMPLOYEE'))throw Error('Employee/Admin access required.');const peer=String(q.withUserId||'');const ids=[];rows_('messages').forEach(r=>{if(String(r.toUserId)===String(u.id)&&(!peer||String(r.fromUserId)===peer)&&r.status!=='READ'){r.status='READ';r.readAt=iso_();write_('messages',r.id,r);ids.push(r.id);}});if(ids.length){const wanted={};ids.forEach(id=>wanted[id]=true);rows_('notifications').filter(n=>String(n.userId)===String(u.id)&&wanted[String(n.relatedId)]).forEach(n=>{n.readAt=iso_();write_('notifications',n.id,n);});}return {marked:ids.length};}
function setLeaveStatus_(u,q){needAdmin_(u);const r=rows_('leave').find(x=>String(x.id)===String(q.id));if(!r)throw Error('Leave request not found.');const status=String(q.status||'').toUpperCase();if(!['APPROVED','REJECTED'].includes(status))throw Error('Status must be APPROVED or REJECTED.');r.status=status;r.approvedBy=u.id;r.updatedAt=iso_();write_('leave',r.id,r);const emp=rows_('employees').find(x=>String(x.id)===String(r.employeeId));const recipient=emp?rows_('users').find(x=>String(x.employeeId)===String(emp.id)):null;if(recipient)rawAppend_('DB_NOTIFICATIONS',{id:uid_(),userId:recipient.id,title:'Leave request '+status.toLowerCase(),message:'Your leave request from '+r.fromDate+' to '+r.toDate+' was '+status.toLowerCase()+'.',type:'LEAVE_STATUS',relatedId:r.id,readAt:'',createdAt:iso_()});activity_(u,'LEAVE_STATUS','leave',r.id,status);return r;}
function createInvoice_(u,q){
  authorize_(u,'invoices','create');const r=sanitize_('invoices',q.record||{});if(!r.clientId)throw Error('clientId required.');
  if(u.role==='CLIENT'&&String(r.clientId)!==String(u.clientId))throw Error('Access denied.');
  r.id=uid_();r.createdAt=iso_();r.updatedAt=iso_();r.createdBy=u.id;invoiceMath_(r);append_('invoices',r);activity_(u,'CREATE_INVOICE','invoices',r.id,r.invoiceNo);return r;
}
function invoiceMath_(r){
  const sub=num_(r.subtotal),tax=num_(r.taxAmount),disc=num_(r.discount);
  if(sub<0||tax<0||disc<0||disc>sub+tax)throw Error('Invalid invoice amounts.');
  r.totalAmount=round_(sub+tax-disc);r.status=r.status||'ISSUED';
  if(!r.invoiceNo)r.invoiceNo='KMMC-'+Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'yyyyMMdd')+'-'+r.id.slice(0,6).toUpperCase();
}
function recordCollection_(u,q){
  authorize_(u,'collections','create');const r=sanitize_('collections',q.record||{});if(!r.clientId||num_(r.amount)<=0)throw Error('clientId and positive amount required.');
  if(u.role==='CLIENT'&&String(r.clientId)!==String(u.clientId))throw Error('Access denied.');
  r.id=uid_();r.amount=round_(num_(r.amount));r.collectionDate=r.collectionDate||iso_().slice(0,10);r.receivedBy=u.id;r.createdAt=iso_();r.status=r.status||'RECEIVED';r.receiptNo=r.receiptNo||'RCPT-'+r.id.slice(0,8).toUpperCase();
  append_('collections',r);activity_(u,'COLLECTION','collections',r.id,String(r.amount));return r;
}
function outstanding_(u,q){
  const cid=u.role==='CLIENT'?String(u.clientId||''):String(q.clientId||'');
  if(u.role==='CLIENT'&&!cid)throw Error('Client login is not linked to clientId.');
  if(!isAdmin_(u)&&!['EMPLOYEE','CLIENT'].includes(String(u.role||'').toUpperCase()))throw Error('Access denied.');
  let clients=rows_('clients').filter(c=>!cid||String(c.id)===cid);
  if(u.role==='EMPLOYEE')clients=clients.filter(c=>!c.assignedEmployeeId||String(c.assignedEmployeeId)===String(u.employeeId));
  return clients.map(c=>{
    const inv=rows_('invoices').filter(i=>String(i.clientId)===String(c.id)&&String(i.status).toUpperCase()!=='CANCELLED');
    const col=rows_('collections').filter(x=>String(x.clientId)===String(c.id)&&String(x.status||'RECEIVED').toUpperCase()!=='CANCELLED');
    const invoiced=inv.reduce((s,x)=>s+num_(x.totalAmount),0),received=col.reduce((s,x)=>s+num_(x.amount),0),opening=num_(c.openingBalance);
    return {clientId:c.id,clientCode:c.clientCode||'',clientName:c.name||'',invoiceCount:inv.length,invoicedAmount:round_(invoiced),collectionAmount:round_(received),openingBalance:round_(opening),outstanding:round_(opening+invoiced-received),invoices:inv.map(i=>({id:i.id,invoiceNo:i.invoiceNo,dueDate:i.dueDate,totalAmount:num_(i.totalAmount),status:i.status}))};
  });
}
function outstandingSummary_(u){
  const a=outstanding_(u,{});return {clients:a,totalOutstanding:round_(a.reduce((s,x)=>s+x.outstanding,0)),totalInvoiced:round_(a.reduce((s,x)=>s+x.invoicedAmount,0)),totalCollected:round_(a.reduce((s,x)=>s+x.collectionAmount,0))};
}

/** Admin-only accounting foundation. Posted vouchers are reversed, never silently deleted. */
function validateAccount_(r){
 if(!String(r.accountCode||'').trim()||!String(r.name||'').trim())throw Error('Account code and account name are required.');
 if(String(r.clientId||'').trim()&&!rows_('clients').some(c=>String(c.id)===String(r.clientId)))throw Error('Linked client was not found. A client may have multiple ledgers, but each ledger must reference a valid client ID.');
 if(rows_('accounts').some(x=>String(x.accountCode).toLowerCase()===String(r.accountCode).toLowerCase()&&String(x.id)!==String(r.id||'')))throw Error('Account code already exists.');
 if(['ASSET','LIABILITY','EQUITY','INCOME','EXPENSE'].indexOf(String(r.group||'').toUpperCase())<0)throw Error('Invalid account group.');
 r.openingBalance=round_(Math.abs(num_(r.openingBalance)));
 if(!['DEBIT','CREDIT'].includes(String(r.openingSide||'DEBIT').toUpperCase()))throw Error('Opening balance side must be DEBIT or CREDIT.');
}
function accountingAccount_(id){const a=rows_('accounts').find(x=>String(x.id)===String(id)&&String(x.active||'ACTIVE').toUpperCase()==='ACTIVE');if(!a)throw Error('Select a valid active account.');return a;}
function assertAccountingPair_(debitId,creditId,amount){
 const d=accountingAccount_(debitId),c=accountingAccount_(creditId);
 if(String(d.id)===String(c.id))throw Error('Debit and credit accounts must be different.');
 if(!(num_(amount)>0)||!isFinite(Number(amount)))throw Error('Amount must be greater than zero.');
 return {debit:d,credit:c,amount:round_(num_(amount))};
}
function voucherNo_(prefix){return prefix+'-'+Utilities.formatDate(new Date(),'Asia/Kolkata','yyyyMMdd')+'-'+Utilities.getUuid().slice(0,6).toUpperCase();}
function accountPaymentMode_(account,requested){
  const name=String(account.name||'').toLowerCase(),type=String(account.type||'').toLowerCase();
  if(/cash/.test(name)||/cash/.test(type))return 'CASH';
  if(/bank|current account|savings account/.test(name)||/bank/.test(type)){
    const mode=String(requested||'').toUpperCase();
    if(!['UPI','QR','BANK_TRANSFER','CHEQUE','OTHER'].includes(mode))throw Error('Select a payment mode for the bank account: UPI, QR, Bank Transfer, Cheque or Other.');
    return mode;
  }
  const mode=String(requested||'OTHER').toUpperCase();
  if(!['UPI','QR','BANK_TRANSFER','CHEQUE','OTHER','CASH'].includes(mode))throw Error('Invalid payment mode.');
  return mode;
}
function pendingVoucherReferences_(u,q){
  needAdmin_(u);
  const kind=String(q.kind||q.voucherType||'RECEIVABLE').toUpperCase();
  if(!['RECEIVABLE','PAYABLE','SALES','PURCHASE'].includes(kind))throw Error('Reference kind must be RECEIVABLE or PAYABLE.');
  const clientId=String(q.clientId||'').trim(),isPayable=['PAYABLE','PURCHASE'].includes(kind);
  if(clientId&&!rows_('clients').some(c=>String(c.id)===clientId))throw Error('Selected client does not exist.');
  return {kind:isPayable?'PAYABLE':'RECEIVABLE',clientId,records:accountingOpenReferences_(isPayable,clientId)};
}
function accountingOpenReferences_(isPayable,clientId){
  const refs=[];
  if(!isPayable){
    rows_('invoices').filter(i=>String(i.status||'').toUpperCase()!=='CANCELLED'&&(!clientId||String(i.clientId)===clientId)).forEach(i=>{
      const total=round_(num_(i.totalAmount||i.amount)),allocated=round_(receiptAllocatedTo_(String(i.id))),open=round_(Math.max(0,total-allocated));
      if(open>0.009)refs.push({id:String(i.id),referenceId:String(i.id),referenceType:'SALES_INVOICE',referenceNo:String(i.invoiceNo||''),date:String(i.invoiceDate||''),clientId:String(i.clientId||''),party:clientName_(i.clientId),totalAmount:total,adjustedAmount:allocated,pendingAmount:open,label:String(i.invoiceNo||'Sales invoice')+' · '+clientName_(i.clientId)+' · Pending ₹'+open.toFixed(2)});
    });
  }else{
    rows_('vouchers').filter(v=>String(v.voucherType||'').toUpperCase()==='PURCHASE'&&String(v.status||'POSTED').toUpperCase()!=='CANCELLED'&&(!clientId||String(v.clientId)===clientId)).forEach(v=>{
      const total=round_(num_(v.amount)),allocated=round_(paymentAllocatedTo_(String(v.id))),open=round_(Math.max(0,total-allocated));
      if(open>0.009)refs.push({id:String(v.id),referenceId:String(v.id),referenceType:'PURCHASE_VOUCHER',referenceNo:String(v.voucherNo||''),date:String(v.date||''),clientId:String(v.clientId||''),party:String(v.party||clientName_(v.clientId)),totalAmount:total,adjustedAmount:allocated,pendingAmount:open,label:String(v.voucherNo||'Purchase voucher')+' · '+String(v.party||clientName_(v.clientId))+' · Pending ₹'+open.toFixed(2)});
    });
  }
  return refs.sort((a,b)=>String(a.date).localeCompare(String(b.date)));
}
function clientName_(clientId){const c=rows_('clients').find(x=>String(x.id)===String(clientId));return c?String(c.name||''):'Unlinked party';}
function receiptAllocatedTo_(referenceId){
  let total=0;
  rows_('collections').filter(x=>String(x.invoiceId)===referenceId&&String(x.status||'').toUpperCase()!=='CANCELLED').forEach(x=>total=round_(total+num_(x.amount)));
  rows_('receipts').filter(x=>String(x.status||'POSTED').toUpperCase()==='POSTED').forEach(x=>{
    const refs=parseStoredAdjustments_(x.referenceAdjustments);
    refs.forEach(r=>{if(String(r.invoiceId||r.referenceId)===referenceId)total=round_(total+num_(r.amount||r.adjustedAmount));});
    if(!refs.length&&String(x.invoiceId)===referenceId)total=round_(total+num_(x.adjustedAmount||x.amount));
  });
  return total;
}
function paymentAllocatedTo_(referenceId){
  let total=0;
  rows_('payments').filter(x=>String(x.status||'POSTED').toUpperCase()==='POSTED').forEach(x=>{
    const refs=parseStoredAdjustments_(x.referenceAdjustments);
    refs.forEach(r=>{if(String(r.purchaseVoucherId||r.referenceId||r.invoiceId)===referenceId)total=round_(total+num_(r.amount||r.adjustedAmount));});
  });
  return total;
}
function parseStoredAdjustments_(value){if(!value)return [];if(Array.isArray(value))return value;try{const x=JSON.parse(String(value));return Array.isArray(x)?x:[];}catch(e){return [];}}
function parseReferenceAdjustments_(x,clientId,isPayable){
  let refs=x.referenceAdjustments||[];
  if(typeof refs==='string'&&refs.trim()){try{refs=JSON.parse(refs);}catch(e){throw Error('Reference adjustments must be valid JSON.');}}
  if(!Array.isArray(refs))throw Error('Reference adjustments must be a list.');
  let total=0;const normalized=[];
  refs.forEach(ref=>{
    const referenceId=String(ref.referenceId||ref.invoiceId||ref.purchaseVoucherId||'').trim(),amount=round_(num_(ref.amount||ref.adjustedAmount));
    if(!referenceId)throw Error('Every reference adjustment must identify a pending invoice or purchase voucher.');
    if(!(amount>0))throw Error('Each reference adjustment amount must be greater than zero.');
    const available=accountingOpenReferences_(!!isPayable,clientId).find(v=>String(v.id)===referenceId);
    if(!available)throw Error('Reference is not a pending '+(isPayable?'payable purchase voucher':'receivable sales invoice')+' for the selected client.');
    if(amount>available.pendingAmount+0.01)throw Error('Adjustment exceeds the pending balance for '+available.referenceNo+'.');
    total=round_(total+amount);
    normalized.push({referenceId,invoiceId:isPayable?'':referenceId,purchaseVoucherId:isPayable?referenceId:'',referenceType:available.referenceType,referenceNo:available.referenceNo,amount});
  });
  if(total>round_(num_(x.amount))+0.01)throw Error('Total reference adjustment cannot exceed the voucher amount.');
  return {refs:normalized,total};
}
function validateOtherNarration_(mode,narration){
  if(String(mode||'').toUpperCase()==='OTHER'&&!String(narration||'').trim())throw Error('Narration is mandatory when payment mode is Other.');
}
function postAccountingReceipt_(u,q){
  needAdmin_(u);const x=q.record||{},pair=assertAccountingPair_(x.depositAccountId,x.counterAccountId,x.amount);
  const id=uid_(),now=iso_(),date=String(x.date||localDay_(new Date())),status=String(x.status||'POSTED').toUpperCase();
  if(!String(x.receivedFrom||'').trim())throw Error('Received from is required.');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Receipt date must be YYYY-MM-DD.');
  if(!['POSTED','DRAFT'].includes(status))throw Error('Receipt status must be POSTED or DRAFT.');
  const clientId=String(x.clientId||'').trim(),invoiceId=String(x.invoiceId||'').trim();
  if(clientId&&!rows_('clients').some(c=>String(c.id)===clientId))throw Error('Selected client does not exist.');
  if(pair.credit.clientId&&clientId&&String(pair.credit.clientId)!==clientId)throw Error('Selected receivable ledger belongs to a different client.');
  if(pair.credit.clientId&&!clientId)throw Error('Client ID must be populated from the selected client ledger.');
  if(invoiceId){const inv=rows_('invoices').find(i=>String(i.id)===invoiceId);if(!inv)throw Error('Referenced invoice was not found.');if(clientId&&String(inv.clientId)!==clientId)throw Error('Referenced invoice belongs to a different client.');}
  const mode=accountPaymentMode_(pair.debit,x.mode);validateOtherNarration_(mode,x.narration);
  const adjustment=parseReferenceAdjustments_(x,clientId,false);
  const refs=adjustment.refs.length?adjustment.refs:(invoiceId?[{invoiceId,amount:round_(num_(x.adjustedAmount||x.amount))}]:[]);
  const r={id,voucherNo:voucherNo_('RCPT'),date,receivedFrom:String(x.receivedFrom).trim(),category:String(x.category||'OTHER'),depositAccountId:pair.debit.id,counterAccountId:pair.credit.id,amount:pair.amount,mode,referenceNo:String(x.referenceNo||''),remarksNo:String(x.remarksNo||''),clientId,invoiceId,referenceType:String(x.referenceType||(refs.length?'SALES_INVOICE':'')),referenceId:String(x.referenceId||invoiceId),adjustedAmount:round_(adjustment.total||num_(x.adjustedAmount)),referenceAdjustments:JSON.stringify(refs),narration:String(x.narration||''),attachmentUrl:String(x.attachmentUrl||''),attachmentDriveFileId:String(x.attachmentDriveFileId||''),status,createdBy:u.id,createdAt:now,updatedAt:now};
  withAccountingLock_(()=>{append_('receipts',r);if(status==='POSTED')appendLedgerPair_(u,{date,type:'RECEIPT',id,voucherNo:r.voucherNo,debit:pair.debit,credit:pair.credit,amount:pair.amount,narration:r.narration});});
  activity_(u,'ACCOUNTING_RECEIPT','receipts',id,r.voucherNo);return publicRec_('receipts',r);
}
function postAccountingPayment_(u,q){
  needAdmin_(u);const x=q.record||{},pair=assertAccountingPair_(x.counterAccountId,x.paymentAccountId,x.amount);
  const id=uid_(),now=iso_(),date=String(x.date||localDay_(new Date())),status=String(x.status||'POSTED').toUpperCase();
  if(!String(x.paidTo||'').trim())throw Error('Paid to is required.');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Payment date must be YYYY-MM-DD.');
  if(!['POSTED','DRAFT'].includes(status))throw Error('Payment status must be POSTED or DRAFT.');
  const clientId=String(x.clientId||'').trim();
  if(clientId&&!rows_('clients').some(c=>String(c.id)===clientId))throw Error('Selected client does not exist.');
  if(pair.debit.clientId&&clientId&&String(pair.debit.clientId)!==clientId)throw Error('Selected payable ledger belongs to a different client.');
  if(pair.debit.clientId&&!clientId)throw Error('Client ID must be populated from the selected client ledger.');
  const mode=accountPaymentMode_(pair.credit,x.mode);validateOtherNarration_(mode,x.narration);
  const adjustment=parseReferenceAdjustments_(x,clientId,true);
  const r={id,voucherNo:voucherNo_('PAY'),date,paidTo:String(x.paidTo).trim(),category:String(x.category||'OFFICE_EXPENSE'),paymentAccountId:pair.credit.id,counterAccountId:pair.debit.id,amount:pair.amount,mode,referenceNo:String(x.referenceNo||''),remarksNo:String(x.remarksNo||''),employeeId:String(x.employeeId||''),claimId:String(x.claimId||''),clientId,referenceType:String(x.referenceType||''),referenceId:String(x.referenceId||''),adjustedAmount:round_(adjustment.total||num_(x.adjustedAmount)),referenceAdjustments:JSON.stringify(adjustment.refs),narration:String(x.narration||''),attachmentUrl:String(x.attachmentUrl||''),attachmentDriveFileId:String(x.attachmentDriveFileId||''),status,createdBy:u.id,createdAt:now,updatedAt:now};
  withAccountingLock_(()=>{append_('payments',r);if(status==='POSTED')appendLedgerPair_(u,{date,type:'PAYMENT',id,voucherNo:r.voucherNo,debit:pair.debit,credit:pair.credit,amount:pair.amount,narration:r.narration});});
  activity_(u,'ACCOUNTING_PAYMENT','payments',id,r.voucherNo);return publicRec_('payments',r);
}

function postAccountingVoucher_(u,q){
 needAdmin_(u);
 const x=q.record||{},now=iso_(),date=String(x.date||localDay_(new Date())),type=String(x.voucherType||'JOURNAL').toUpperCase(),allowed=['RECEIPT','PAYMENT','CONTRA','JOURNAL','SALES','PURCHASE','CREDIT_NOTE','DEBIT_NOTE'];
 if(!allowed.includes(type))throw Error('Unsupported voucher type.');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Voucher date must be YYYY-MM-DD.');
 const party=String(x.party||'').trim();if(!['JOURNAL','CONTRA'].includes(type)&&!party)throw Error('Party / particulars is required for this voucher type.');
 const status=String(x.status||'POSTED').toUpperCase();if(!['POSTED','DRAFT'].includes(status))throw Error('Voucher status must be POSTED or DRAFT.');
 const clientId=String(x.clientId||'').trim(),partyAccountId=String(x.partyAccountId||'').trim();
 if(clientId&&!rows_('clients').some(c=>String(c.id)===clientId))throw Error('Selected client ID does not exist.');
 if(partyAccountId){const partyAccount=accountingAccount_(partyAccountId);if(partyAccount.clientId&&clientId&&String(partyAccount.clientId)!==clientId)throw Error('Selected party ledger belongs to a different client.');if(partyAccount.clientId&&!clientId)throw Error('Client ID must be supplied for the selected party ledger.');}if(['SALES','PURCHASE'].includes(type)&&partyAccountId){const pa=accountingAccount_(partyAccountId),g=String(pa.group||'').toUpperCase();if(type==='SALES'&&!['ASSET','LIABILITY'].includes(g))throw Error('Sales vouchers must post through Trade Receivables / the selected client ledger.');if(type==='PURCHASE'&&!['ASSET','LIABILITY'].includes(g))throw Error('Purchase vouchers must post through Trade Payables / the selected supplier ledger.');}
 const amount=round_(num_(x.amount));if(!(amount>0))throw Error('Amount must be greater than zero.');
 const id=uid_(),prefix={RECEIPT:'RCPT',PAYMENT:'PAY',CONTRA:'CNTR',JOURNAL:'JRN',SALES:'SAL',PURCHASE:'PUR',CREDIT_NOTE:'CRN',DEBIT_NOTE:'DBN'}[type],voucherNo=String(x.voucherNo||voucherNo_(prefix));
 validateOtherNarration_(String(x.mode||'').toUpperCase(),x.narration);const taxable=round_(num_(x.taxableValue)),cgst=round_(num_(x.cgst)),sgst=round_(num_(x.sgst)),igst=round_(num_(x.igst)),taxTotal=round_(cgst+sgst+igst);
 let lines=[];
 const addLine=(accountId,debit,credit)=>{const a=accountingAccount_(accountId);if(debit<0||credit<0||(debit&&credit))throw Error('Invalid debit/credit line.');if(debit||credit)lines.push({account:a,debit:round_(debit),credit:round_(credit)});};
 const splitEnabled=(type==='SALES'||type==='PURCHASE')&&x.taxableValue!==undefined&&x.taxableValue!==''&&(taxTotal>0||x.splitGst===true||x.splitGst==='true');
 if(splitEnabled){
   const salesPurchaseId=String(x.salesPurchaseAccountId||((type==='SALES')?x.creditAccountId:x.debitAccountId)||'');
   const partyId=String(x.partyAccountId||((type==='SALES')?x.debitAccountId:x.creditAccountId)||'');
   if(!partyId||!salesPurchaseId)throw Error('Select both the party ledger and sales/purchase ledger.');
   if(!(taxable>0)||Math.abs(round_(taxable+taxTotal-amount))>0.02)throw Error('Invoice amount must equal taxable value plus CGST, SGST and IGST.');
   if(cgst&&sgst&&igst)throw Error('Use either local GST (CGST/SGST) or IGST, not both.');
   if(type==='SALES'){
     addLine(partyId,amount,0);addLine(salesPurchaseId,0,taxable);
     if(cgst)addLine(x.cgstAccountId,0,cgst);if(sgst)addLine(x.sgstAccountId,0,sgst);if(igst)addLine(x.igstAccountId,0,igst);
   }else{
     addLine(salesPurchaseId,taxable,0);
     if(cgst)addLine(x.inputCgstAccountId||x.cgstAccountId,cgst,0);if(sgst)addLine(x.inputSgstAccountId||x.sgstAccountId,sgst,0);if(igst)addLine(x.inputIgstAccountId||x.igstAccountId,igst,0);
     addLine(partyId,0,amount);
   }
 }else{const pair=assertAccountingPair_(x.debitAccountId,x.creditAccountId,amount);lines=[{account:pair.debit,debit:amount,credit:0},{account:pair.credit,debit:0,credit:amount}];}
 const totalDr=round_(lines.reduce((n,l)=>n+l.debit,0)),totalCr=round_(lines.reduce((n,l)=>n+l.credit,0));
 if(Math.abs(totalDr-totalCr)>0.02)throw Error('Voucher is not balanced. Debit '+totalDr+' and credit '+totalCr+'.');
 const r={id,voucherNo,voucherType:type,date,party,debitAccountId:String(x.debitAccountId||''),creditAccountId:String(x.creditAccountId||''),amount,mode:String(x.mode||'OTHER').toUpperCase(),referenceNo:String(x.referenceNo||''),narration:String(x.narration||''),attachmentUrl:String(x.attachmentUrl||''),attachmentDriveFileId:String(x.attachmentDriveFileId||''),status,createdBy:u.id,createdAt:now,updatedAt:now,clientId,partyAccountId, taxableValue:taxable,gstRate:round_(num_(x.gstRate)),cgst,sgst,igst,salesPurchaseAccountId:String(x.salesPurchaseAccountId||''),cgstAccountId:String(x.cgstAccountId||''),sgstAccountId:String(x.sgstAccountId||''),igstAccountId:String(x.igstAccountId||''),inputCgstAccountId:String(x.inputCgstAccountId||''),inputSgstAccountId:String(x.inputSgstAccountId||''),inputIgstAccountId:String(x.inputIgstAccountId||''),referenceType:String(x.referenceType||''),referenceId:String(x.referenceId||''),adjustedAmount:round_(num_(x.adjustedAmount))};
 withAccountingLock_(()=>{append_('vouchers',r);if(status==='POSTED')lines.forEach(l=>appendLedgerLine_(u,{date,type,id,voucherNo,account:l.account,debit:l.debit,credit:l.credit,narration:r.narration||party}));});
 activity_(u,'ACCOUNTING_VOUCHER','vouchers',r.id,r.voucherNo+' '+type);return publicRec_('vouchers',r);
}
function withAccountingLock_(fn){const lock=LockService.getScriptLock();lock.waitLock(10000);try{return fn();}finally{lock.releaseLock();}}
function appendLedgerLine_(u,v){const common={entryDate:v.date,voucherType:v.type,voucherId:v.id,voucherNo:v.voucherNo,narration:v.narration,status:'POSTED',createdBy:u.id,createdAt:iso_()};append_('ledger',Object.assign({id:uid_(),accountId:v.account.id,accountCode:v.account.accountCode,accountName:v.account.name,group:v.account.group,debit:round_(num_(v.debit)),credit:round_(num_(v.credit))},common));}
function appendLedgerPair_(u,v){appendLedgerLine_(u,{date:v.date,type:v.type,id:v.id,voucherNo:v.voucherNo,account:v.debit,debit:v.amount,credit:0,narration:v.narration});appendLedgerLine_(u,{date:v.date,type:v.type,id:v.id,voucherNo:v.voucherNo,account:v.credit,debit:0,credit:v.amount,narration:v.narration});}
function cancelAccountingVoucher_(u,q){
 needAdmin_(u);const type=String(q.voucherType||'').toUpperCase(),id=String(q.id||'');
 if(!['RECEIPT','PAYMENT'].includes(type)||!id)throw Error('Voucher type and ID are required.');
 const module=type==='RECEIPT'?'receipts':'payments',r=rows_(module).find(x=>String(x.id)===id);
 if(!r)throw Error('Voucher not found.');if(r.status==='CANCELLED')throw Error('Voucher is already cancelled.');
 withAccountingLock_(()=>{if(r.status==='POSTED'){const entries=rows_('ledger').filter(x=>String(x.voucherId)===id&&String(x.status)==='POSTED');if(entries.length!==2)throw Error('Cannot reverse: expected two posted ledger lines.');const revId=uid_(),revNo=voucherNo_('REV'),date=localDay_(new Date());entries.forEach(e=>append_('ledger',{id:uid_(),entryDate:date,voucherType:'REVERSAL',voucherId:revId,voucherNo:revNo,accountId:e.accountId,accountCode:e.accountCode,accountName:e.accountName,group:e.group,debit:num_(e.credit),credit:num_(e.debit),narration:'Reversal of '+r.voucherNo,status:'POSTED',createdBy:u.id,createdAt:iso_()}));}r.status='CANCELLED';r.updatedAt=iso_();write_(module,r.id,r);});
 activity_(u,'CANCEL_ACCOUNTING_VOUCHER',module,id,r.voucherNo);return {cancelled:true,id:r.id,voucherNo:r.voucherNo};
}
function accountingLedger_(u,q){needAdmin_(u);const id=String(q.accountId||'');if(!id)throw Error('Account is required.');const a=rows_('accounts').find(x=>String(x.id)===id);if(!a)throw Error('Account not found.');const from=String(q.fromDate||'0000-01-01'),to=String(q.toDate||localDay_(new Date()));if(from>to)throw Error('From date must be on or before To date.');const all=rows_('ledger').filter(e=>String(e.accountId)===id&&String(e.status)==='POSTED');const opening=round_(num_(a.openingBalance)*(String(a.openingSide||'DEBIT').toUpperCase()==='CREDIT'?-1:1)+all.filter(e=>String(e.entryDate)<from).reduce((s,e)=>s+num_(e.debit)-num_(e.credit),0));const es=all.filter(e=>String(e.entryDate)>=from&&String(e.entryDate)<=to).sort((x,y)=>String(x.entryDate).localeCompare(String(y.entryDate))||String(x.createdAt).localeCompare(String(y.createdAt)));let run=opening;const entries=es.map(e=>({date:e.entryDate,voucherType:e.voucherType,voucherNo:e.voucherNo,narration:e.narration||'',debit:round_(num_(e.debit)),credit:round_(num_(e.credit)),balance:run=round_(run+num_(e.debit)-num_(e.credit))}));return {account:publicRec_('accounts',a),fromDate:from,toDate:to,openingBalance:opening,closingBalance:run,totalDebit:round_(entries.reduce((s,e)=>s+e.debit,0)),totalCredit:round_(entries.reduce((s,e)=>s+e.credit,0)),entries};}
function accountingReports_(u,q){
 needAdmin_(u);const from=String(q.fromDate||'0000-01-01'),to=String(q.toDate||localDay_(new Date()));if(from>to)throw Error('From date must be on or before To date.');
 const accounts=rows_('accounts'),ledger=rows_('ledger').filter(e=>String(e.status)==='POSTED'&&String(e.entryDate)>=from&&String(e.entryDate)<=to),by={};
 accounts.forEach(a=>{by[a.id]={accountId:a.id,accountCode:a.accountCode,accountName:a.name,group:String(a.group||'').toUpperCase(),debit:0,credit:0,net:0,openingBalance:round_(num_(a.openingBalance)),openingSide:a.openingSide||'DEBIT'};});
 ledger.forEach(e=>{const a=by[e.accountId]||(by[e.accountId]={accountId:e.accountId,accountCode:e.accountCode,accountName:e.accountName,group:String(e.group||'').toUpperCase(),debit:0,credit:0,net:0,openingBalance:0,openingSide:'DEBIT'});a.debit=round_(a.debit+num_(e.debit));a.credit=round_(a.credit+num_(e.credit));});
 const list=Object.values(by).map(a=>{a.net=round_((String(a.openingSide).toUpperCase()==='CREDIT'?-a.openingBalance:a.openingBalance)+a.debit-a.credit);a.accountCode=String(a.accountCode||'');return a;}).sort((a,b)=>a.accountCode.localeCompare(b.accountCode));
 const totalDebit=round_(ledger.reduce((s,e)=>s+num_(e.debit),0)),totalCredit=round_(ledger.reduce((s,e)=>s+num_(e.credit),0));
 const balanceSide=a=>({accountId:a.accountId,accountCode:a.accountCode,accountName:a.accountName,group:a.group,debitBalance:round_(Math.max(0,a.net)),creditBalance:round_(Math.max(0,-a.net)),net:a.net});
 const income=list.filter(a=>a.group==='INCOME').map(balanceSide),expenses=list.filter(a=>a.group==='EXPENSE').map(balanceSide),assets=list.filter(a=>a.group==='ASSET').map(balanceSide),liabilities=list.filter(a=>a.group==='LIABILITY'||a.group==='EQUITY').map(balanceSide);
 const totalIncome=round_(income.reduce((s,a)=>s+a.creditBalance-a.debitBalance,0)),totalExpenses=round_(expenses.reduce((s,a)=>s+a.debitBalance-a.creditBalance,0));
 const gstAccounts=list.filter(a=>/gst|input tax|output tax|cgst|sgst|igst|itc/i.test(a.accountName));
 const gstByType={cgst:{debit:0,credit:0},sgst:{debit:0,credit:0},igst:{debit:0,credit:0}};
 ledger.forEach(e=>{const name=String(e.accountName||'').toLowerCase(),k=name.includes('cgst')?'cgst':name.includes('sgst')?'sgst':name.includes('igst')?'igst':'';if(k){gstByType[k].debit=round_(gstByType[k].debit+num_(e.debit));gstByType[k].credit=round_(gstByType[k].credit+num_(e.credit));}});
 return {fromDate:from,toDate:to,ledger:list,trialBalance:list.map(a=>({accountCode:a.accountCode,accountName:a.accountName,group:a.group,debit:a.debit,credit:a.credit,net:a.net})),profitLoss:{income,expenses,totalIncome,totalExpenses,netProfit:round_(totalIncome-totalExpenses)},balanceSheet:{assets,liabilities,totalAssets:round_(assets.reduce((s,a)=>s+a.debitBalance-a.creditBalance,0)),totalLiabilitiesAndEquity:round_(liabilities.reduce((s,a)=>s+a.creditBalance-a.debitBalance,0))},gst:{accounts:gstAccounts,byType:gstByType,netOutputTax:round_(Object.values(gstByType).reduce((s,a)=>s+a.credit-a.debit,0))},summary:[{label:'Total Debit',net:totalDebit,debit:totalDebit,credit:0},{label:'Total Credit',net:totalCredit,debit:0,credit:totalCredit},{label:'Debit less Credit',net:round_(totalDebit-totalCredit),debit:totalDebit,credit:totalCredit}],ledgerEntries:ledger.length};
}
function module_(k){const raw=String(k||'').trim();const key=Object.keys(KMMC.M).find(x=>x.toLowerCase()===raw.toLowerCase());if(!key)throw Error('Unknown module: '+raw.toLowerCase());return key;}
function sanitize_(k,input){
  const out={},h=KMMC.M[k].h;
  h.forEach(key=>{if(['id','createdAt','updatedAt','passwordHash','salt','lastLoginAt','createdBy','receivedBy','uploadedBy'].includes(key))return;if(Object.prototype.hasOwnProperty.call(input,key)){const v=input[key];if(typeof v==='string'&&v.length>20000)throw Error('Field too long: '+key);out[key]=v==null?'':v;}});
  return out;
}
function employeeApprovalStatus_(u){if(!u||String(u.role||'').toUpperCase()!=='EMPLOYEE'||!u.employeeId)return 'APPROVED';const e=rows_('employees').find(x=>String(x.id)===String(u.employeeId));return String(e&&e.approvalStatus||'APPROVED').toUpperCase();}
function myEmployeeProfileHistory_(u){
  if(!u||u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  ensureHeaders_(sheet_(KMMC.M.profileChanges.s),KMMC.M.profileChanges.h);
  return rows_('profileChanges').filter(x=>String(x.employeeId)===String(u.employeeId)).sort((a,b)=>String(b.submittedAt).localeCompare(String(a.submittedAt))).slice(0,50).map(x=>{
    let changes={};try{changes=JSON.parse(x.changesJson||'{}');}catch(ignore){}
    return {id:x.id,status:String(x.status||'PENDING').toUpperCase(),changes,hasPhoto:!!x.photoFileId,submittedAt:x.submittedAt||'',reviewedAt:x.reviewedAt||'',reviewNote:x.reviewNote||''};
  });
}
function myEmployeeDocuments_(u){
  if(!u||u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const root=employeeDriveRoot_(u),items=[];
  const addFiles=(folder,depth)=>{
    const files=folder.getFiles();
    while(files.hasNext()){
      const f=files.next(),mime=f.getMimeType();
      items.push({id:f.getId(),name:f.getName(),mimeType:mime,url:f.getUrl(),downloadUrl:'https://drive.google.com/uc?export=download&id='+f.getId(),updatedAt:f.getLastUpdated()?f.getLastUpdated().toISOString():'',size:f.getSize()});
    }
    if(depth>0){const folders=folder.getFolders();while(folders.hasNext()){const sub=folders.next(),n=sub.getName().toLowerCase();if(n==='resume'||n==='profile - pending')continue;addFiles(sub,depth-1);}}
  };
  addFiles(root,1);
  return {items:items.sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0,100),count:items.length};
}
function myEmployeeProfile_(u){
  if(!u||u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  ensureHeaders_(sheet_(KMMC.M.employees.s),KMMC.M.employees.h);
  ensureHeaders_(sheet_(KMMC.M.profileChanges.s),KMMC.M.profileChanges.h);
  const e=rows_('employees').find(x=>String(x.id)===String(u.employeeId));
  if(!e)return {employeeId:String(u.employeeId),name:String(u.name||''),joiningDate:''};
  const out={};KMMC.M.employees.h.forEach(k=>{if(k!=='salary'&&k!=='approvalNote'&&k!=='approvedBy')out[k]=e[k]??'';});
  out.employeeId=String(e.id);out.name=String(e.name||u.name||'');
  const pending=rows_('profileChanges').filter(x=>String(x.employeeId)===String(e.id)&&String(x.status).toUpperCase()==='PENDING').sort((a,b)=>String(b.submittedAt).localeCompare(String(a.submittedAt)))[0];
  if(pending)out.pendingProfileChange={id:pending.id,status:'PENDING',submittedAt:pending.submittedAt,changes:JSON.parse(pending.changesJson||'{}')};
  return out;
}
function myEmployeeProfilePhotos_(u){
  if(!u||u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const e=rows_('employees').find(x=>String(x.id)===String(u.employeeId));
  if(!e)throw Error('Employee profile not found.');
  const out={profilePhotoDataUrl:'',pendingPhotoDataUrl:''};
  const readImage=id=>{
    if(!id)return '';
    try{
      const file=DriveApp.getFileById(String(id)),blob=file.getBlob(),mime=blob.getContentType();
      if(['image/png','image/jpeg','image/webp'].indexOf(mime)<0)return '';
      return 'data:'+mime+';base64,'+Utilities.base64Encode(blob.getBytes());
    }catch(err){logError_(err);return '';}
  };
  out.profilePhotoDataUrl=readImage(e.profilePhotoFileId);
  const pending=rows_('profileChanges').filter(x=>String(x.employeeId)===String(e.id)&&String(x.status).toUpperCase()==='PENDING').sort((a,b)=>String(b.submittedAt).localeCompare(String(a.submittedAt)))[0];
  if(pending)out.pendingPhotoDataUrl=readImage(pending.photoFileId);
  return out;
}
function updateMyEmployeeProfile_(u,q){
  if(!u||u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    ensureHeaders_(sheet_(KMMC.M.employees.s),KMMC.M.employees.h);ensureHeaders_(sheet_(KMMC.M.profileChanges.s),KMMC.M.profileChanges.h);
    const e=rows_('employees').find(x=>String(x.id)===String(u.employeeId));if(!e)throw Error('Employee profile not found.');
    const p=q.record||{},allowed=['name','email','phone','alternatePhone','dob','gender','maritalStatus','bloodGroup','address','city','state','pincode','emergencyContactName','emergencyContactPhone','education','educationInstitution','educationYear','pan','aadhaarLast4','bankName','bankAccountLast4','ifsc'];
    const changes={};allowed.forEach(k=>{if(p[k]!==undefined&&String(p[k]??'').trim()!==String(e[k]??'').trim())changes[k]=String(p[k]??'').trim();});
    if(!Object.keys(changes).length)return {saved:false,unchanged:true,profile:myEmployeeProfile_(u)};
    if(changes.name!==undefined&&!String(changes.name).trim())throw Error('Name is required.');
    const email=String(changes.email!==undefined?changes.email:e.email||'').trim().toLowerCase();
    if(email&&rows_('employees').some(x=>String(x.id)!==String(e.id)&&String(x.email||'').trim().toLowerCase()===email))throw Error('This email address is already used by another employee.');
    if(changes.email!==undefined)changes.email=email;
    let pending=rows_('profileChanges').find(x=>String(x.employeeId)===String(e.id)&&String(x.status).toUpperCase()==='PENDING');
    const now=iso_();
    if(pending){const merged=Object.assign({},JSON.parse(pending.changesJson||'{}'),changes);pending.changesJson=JSON.stringify(merged);pending.submittedAt=now;write_('profileChanges',pending.id,pending);}
    else{pending={id:uid_(),employeeId:String(e.id),employeeName:String(e.name||u.name||''),changesJson:JSON.stringify(changes),photoFileId:'',status:'PENDING',submittedAt:now,reviewedAt:'',reviewedBy:'',reviewNote:''};append_('profileChanges',pending);}
    activity_(u,'SUBMIT_PROFILE_UPDATE','profileChanges',pending.id,'Awaiting Admin approval');
    return {submitted:true,status:'PENDING',requestId:pending.id,profile:myEmployeeProfile_(u)};
  }finally{lock.releaseLock();}
}
function uploadMyProfilePhoto_(u,q){
  if(!u||u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const mime=String(q.mimeType||'').toLowerCase(),name=String(q.name||'Profile photo').slice(0,120),b64=String(q.base64Data||'').replace(/^data:[^,]*,/,'');
  if(!['image/jpeg','image/png','image/webp'].includes(mime))throw Error('Choose a JPG, PNG or WebP profile photo.');
  if(!b64||b64.length>1800000)throw Error('Profile photo must be smaller than 1.3 MB after cropping.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    ensureHeaders_(sheet_(KMMC.M.profileChanges.s),KMMC.M.profileChanges.h);
    const e=rows_('employees').find(x=>String(x.id)===String(u.employeeId));if(!e)throw Error('Employee profile not found.');
    const root=employeeDriveRoot_(u),folders=root.getFoldersByName('Profile - Pending');const folder=folders.hasNext()?folders.next():root.createFolder('Profile - Pending');
    const file=folder.createFile(Utilities.newBlob(Utilities.base64Decode(b64),mime,name));
    const now=iso_();let pending=rows_('profileChanges').find(x=>String(x.employeeId)===String(e.id)&&String(x.status).toUpperCase()==='PENDING');
    if(pending){if(pending.photoFileId){try{DriveApp.getFileById(String(pending.photoFileId)).setTrashed(true);}catch(ignore){}}pending.photoFileId=file.getId();pending.submittedAt=now;write_('profileChanges',pending.id,pending);}
    else{pending={id:uid_(),employeeId:String(e.id),employeeName:String(e.name||u.name||''),changesJson:'{}',photoFileId:file.getId(),status:'PENDING',submittedAt:now,reviewedAt:'',reviewedBy:'',reviewNote:''};append_('profileChanges',pending);}
    activity_(u,'SUBMIT_PROFILE_PHOTO','profileChanges',pending.id,name);
    return {submitted:true,status:'PENDING',requestId:pending.id,profile:myEmployeeProfile_(u)};
  }finally{lock.releaseLock();}
}
function uploadMyResume_(u,q){
  if(!u||u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const mime=String(q.mimeType||'').toLowerCase(),name=String(q.name||'Resume').trim().slice(0,180),b64=String(q.base64Data||'').replace(/^data:[^,]*,/,'');
  const allowed={'application/pdf':'.pdf','application/msword':'.doc','application/vnd.openxmlformats-officedocument.wordprocessingml.document':'.docx'};
  if(!allowed[mime])throw Error('Upload your resume as PDF, DOC or DOCX.');
  if(!b64||b64.length>11000000)throw Error('Resume file is required and must be smaller than 8 MB.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const e=rows_('employees').find(x=>String(x.id)===String(u.employeeId));if(!e)throw Error('Employee profile not found.');
    const root=employeeDriveRoot_(u),it=root.getFoldersByName('Resume'),folder=it.hasNext()?it.next():root.createFolder('Resume');
    const file=folder.createFile(Utilities.newBlob(Utilities.base64Decode(b64),mime,name));
    if(e.email){try{file.addViewer(String(e.email).trim());}catch(ignore){}}
    const old=String(e.resumeFileId||'');e.resumeFileId=file.getId();e.resumeUrl=file.getUrl();e.updatedAt=iso_();write_('employees',e.id,e);
    if(old&&old!==file.getId()){try{DriveApp.getFileById(old).setTrashed(true);}catch(ignore){}}
    activity_(u,'UPLOAD_EMPLOYEE_RESUME','employees',e.id,name);
    return {uploaded:true,resumeFileId:e.resumeFileId,resumeUrl:e.resumeUrl,resumeName:file.getName(),profile:myEmployeeProfile_(u)};
  }finally{lock.releaseLock();}
}
function listPendingProfileChanges_(admin){
  needAdmin_(admin);ensureHeaders_(sheet_(KMMC.M.profileChanges.s),KMMC.M.profileChanges.h);
  const employees=rows_('employees');
  return rows_('profileChanges').filter(x=>String(x.status).toUpperCase()==='PENDING').sort((a,b)=>String(b.submittedAt).localeCompare(String(a.submittedAt))).map(x=>{
    let changes={};try{changes=JSON.parse(x.changesJson||'{}');}catch(ignore){}
    let photoPreview='';if(x.photoFileId){try{const f=DriveApp.getFileById(String(x.photoFileId)),blob=f.getBlob(),mime=blob.getContentType();if(/^image\/(png|jpeg|webp)$/.test(mime))photoPreview='data:'+mime+';base64,'+Utilities.base64Encode(blob.getBytes());}catch(ignore){}}
    const e=employees.find(v=>String(v.id)===String(x.employeeId))||{};
    const employeeDetails={};KMMC.M.employees.h.forEach(k=>{if(!['salary','approvalNote','approvedBy','profilePhotoFileId','resumeFileId'].includes(k))employeeDetails[k]=e[k]??'';});
    employeeDetails.employeeId=String(e.id||x.employeeId||'');employeeDetails.name=String(e.name||x.employeeName||'');
    employeeDetails.hasResume=!!e.resumeFileId;employeeDetails.resumeUrl=String(e.resumeUrl||'');
    return {id:x.id,employeeId:x.employeeId,employeeName:x.employeeName,changes,hasPhoto:!!x.photoFileId,photoPreview,submittedAt:x.submittedAt,employeeDetails};
  });
}

function reviewProfileChange_(admin,q){
  needAdmin_(admin);const id=String(q.id||''),decision=String(q.decision||'').toUpperCase(),note=String(q.note||'').trim().slice(0,1000);
  if(!['APPROVE','REJECT'].includes(decision))throw Error('Choose Approve or Reject.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    ensureHeaders_(sheet_(KMMC.M.profileChanges.s),KMMC.M.profileChanges.h);
    const request=rows_('profileChanges').find(x=>String(x.id)===id&&String(x.status).toUpperCase()==='PENDING');if(!request)throw Error('Pending profile request not found.');
    const employee=rows_('employees').find(x=>String(x.id)===String(request.employeeId));if(!employee)throw Error('Employee not found.');
    if(decision==='APPROVE'){
      const changes=JSON.parse(request.changesJson||'{}'),allowed=['name','email','phone','alternatePhone','dob','gender','maritalStatus','bloodGroup','address','city','state','pincode','emergencyContactName','emergencyContactPhone','education','educationInstitution','educationYear','pan','aadhaarLast4','bankName','bankAccountLast4','ifsc'];
      allowed.forEach(k=>{if(Object.prototype.hasOwnProperty.call(changes,k))employee[k]=String(changes[k]??'').trim();});
      if(!String(employee.name||'').trim())throw Error('Employee name cannot be blank.');
      const email=String(employee.email||'').trim().toLowerCase();if(email&&rows_('employees').some(x=>String(x.id)!==String(employee.id)&&String(x.email||'').trim().toLowerCase()===email))throw Error('This email address is already used by another employee.');
      employee.email=email;
      if(request.photoFileId){const pendingFile=DriveApp.getFileById(String(request.photoFileId)),root=employeeDriveRoot_({role:'EMPLOYEE',employeeId:employee.id,name:employee.name}),folders=root.getFoldersByName('Profile');const folder=folders.hasNext()?folders.next():root.createFolder('Profile');const oldId=String(employee.profilePhotoFileId||'');const copied=pendingFile.makeCopy('Profile Photo - '+employee.employeeCode,folder);employee.profilePhotoFileId=copied.getId();try{pendingFile.setTrashed(true);}catch(ignore){}if(oldId&&oldId!==copied.getId()){try{DriveApp.getFileById(oldId).setTrashed(true);}catch(ignore){}}}
      employee.updatedAt=iso_();write_('employees',employee.id,employee);
      const account=rows_('users').find(x=>String(x.role)==='EMPLOYEE'&&String(x.employeeId)===String(employee.id));if(account){account.name=employee.name;account.email=employee.email;account.phone=employee.phone;account.updatedAt=iso_();write_('users',account.id,account);}
    }else if(request.photoFileId){try{DriveApp.getFileById(String(request.photoFileId)).setTrashed(true);}catch(ignore){}}
    request.status=decision==='APPROVE'?'APPROVED':'REJECTED';request.reviewedAt=iso_();request.reviewedBy=String(admin.id||'');request.reviewNote=note;write_('profileChanges',request.id,request);
    activity_(admin,'REVIEW_PROFILE_CHANGE','profileChanges',request.id,request.status+' '+note);
    return {reviewed:true,status:request.status};
  }finally{lock.releaseLock();}
}
function createSupportTicket_(u,q){
  ensureHeaders_(sheet_(KMMC.M.supportTickets.s),KMMC.M.supportTickets.h);
  const x=q.record||{},subject=String(x.subject||'').trim().slice(0,180),description=String(x.description||'').trim().slice(0,5000),category=String(x.category||'General').trim().slice(0,80),priority=String(x.priority||'NORMAL').toUpperCase();
  if(!subject)throw Error('Enter a ticket subject.');if(!description)throw Error('Describe the issue or request.');
  if(!['LOW','NORMAL','HIGH','URGENT'].includes(priority))throw Error('Invalid ticket priority.');
  const now=iso_(),id=uid_(),ticketNo='SUP-'+String(rows_('supportTickets').length+1).padStart(5,'0');
  let attachmentFileId='',attachmentUrl='';
  const b64=String(q.base64Data||'').replace(/^data:[^,]*,/,'');
  if(b64){
    if(!['image/jpeg','image/png','image/webp'].includes(String(q.mimeType||'').toLowerCase()))throw Error('Ticket attachment must be JPG, PNG or WebP.');
    if(b64.length>7*1024*1024)throw Error('Ticket image must be smaller than 5 MB.');
    const root=driveRoot_(),it=root.getFoldersByName('SUPPORT TICKETS'),folder=it.hasNext()?it.next():root.createFolder('SUPPORT TICKETS');
    const file=folder.createFile(Utilities.newBlob(Utilities.base64Decode(b64),String(q.mimeType),String(q.fileName||ticketNo+'-reference').slice(0,160)));attachmentFileId=file.getId();attachmentUrl=file.getUrl();
  }
  const r={id,ticketNo,requesterUserId:String(u.id),requesterRole:String(u.role),requesterName:String(u.name||u.username||''),employeeId:String(u.employeeId||''),clientId:String(u.clientId||''),category,subject,description,priority,status:'OPEN',attachmentFileId,attachmentUrl,adminResponse:'',assignedTo:'',createdAt:now,updatedAt:now,closedAt:''};
  append_('supportTickets',r);
  rows_('users').filter(a=>isAdmin_(a)&&String(a.status||'ACTIVE').toUpperCase()==='ACTIVE').forEach(a=>{try{rawAppend_('DB_NOTIFICATIONS',{id:uid_(),userId:a.id,title:'New support ticket '+ticketNo,message:r.requesterName+' raised a support ticket: '+subject,type:'SUPPORT_TICKET',relatedId:id,createdAt:now});}catch(ignore){}});
  activity_(u,'CREATE_SUPPORT_TICKET','supportTickets',id,ticketNo);
  return publicRec_('supportTickets',r);
}
function updateSupportTicket_(admin,q){
  needAdmin_(admin);const id=String(q.id||''),r=rows_('supportTickets').find(x=>String(x.id)===id);if(!r)throw Error('Support ticket not found.');
  const status=String(q.status||r.status).toUpperCase();if(!['OPEN','IN_PROGRESS','WAITING_FOR_USER','RESOLVED','CLOSED'].includes(status))throw Error('Invalid ticket status.');
  r.status=status;r.adminResponse=String(q.adminResponse??r.adminResponse??'').trim().slice(0,5000);r.assignedTo=String(q.assignedTo??r.assignedTo??'').trim().slice(0,180);r.updatedAt=iso_();r.closedAt=['RESOLVED','CLOSED'].includes(status)?r.updatedAt:'';
  write_('supportTickets',r.id,r);activity_(admin,'UPDATE_SUPPORT_TICKET','supportTickets',id,status);return publicRec_('supportTickets',r);
}


function adminActivityHistory_(actor,q){
  needSuperAdmin_(actor);
  const limit=Math.min(Math.max(Number(q.limit||200),1),500);
  const admins=rows_('users').filter(x=>isAdminRole_(x.role));
  const adminIds=new Set(admins.map(x=>String(x.id)));
  const byId=new Map(admins.map(x=>[String(x.id),x]));
  const activity=rows_('activity').filter(x=>adminIds.has(String(x.userId||''))||isAdminRole_(x.role))
    .map(x=>({id:x.id,createdAt:x.createdAt,username:x.username||byId.get(String(x.userId))?.username||'',name:byId.get(String(x.userId))?.name||x.username||'',role:x.role||byId.get(String(x.userId))?.role||'',action:x.action||'',module:x.module||'',recordId:x.recordId||'',details:x.details||'',eventType:'ACTIVITY'}));
  const log=rawRows_('DB_LOGIN_LOG').filter(x=>adminIds.has(String(x.userId||'')))
    .map(x=>({id:x.id,createdAt:x.createdAt,username:x.username||'',name:byId.get(String(x.userId))?.name||x.username||'',role:byId.get(String(x.userId))?.role||'',action:'LOGIN_'+String(x.result||'').toUpperCase(),module:'authentication',recordId:'',details:x.result||'',eventType:'LOGIN'}));
  return activity.concat(log).sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||''))).slice(0,limit);
}
function developerDiagnostics_(actor){
  needDeveloper_(actor);
  const ss=db_(),props=PropertiesService.getScriptProperties().getProperties();
  const triggers=ScriptApp.getProjectTriggers().map(t=>({handler:t.getHandlerFunction(),eventType:String(t.getEventType()),source:String(t.getTriggerSource())}));
  const errors=rawRows_('DB_ERROR_LOG').sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||''))).slice(0,50)
    .map(x=>({id:x.id,action:x.action,message:x.message,createdAt:x.createdAt}));
  const moduleCounts={};Object.keys(KMMC.M).forEach(k=>{try{moduleCounts[k]=rows_(k).length;}catch(e){moduleCounts[k]='UNAVAILABLE';}});
  const configKeys=rawRows_('DB_SYSTEM_CONFIG').map(x=>({key:String(x.key||''),updatedAt:x.updatedAt||''}));
  return {app:'KMMC ERP API',version:KMMC.VERSION,database:{configured:!!props[KMMC.DB_PROP],spreadsheetName:ss.getName(),moduleCount:Object.keys(KMMC.M).length,modules:moduleCounts},scriptProperties:Object.keys(props).filter(k=>!/(SECRET|PASSWORD|TOKEN|KEY|ID)$/i.test(k)).sort(),systemConfig:configKeys,triggers,errors,generatedAt:iso_()};
}

function developerDatabaseTest_(actor){
  needDeveloper_(actor);
  const ss=db_(),result={connected:true,spreadsheetName:ss.getName(),spreadsheetIdSuffix:ss.getId().slice(-6),checkedAt:iso_(),requiredSheets:[],missingSheets:[]};
  const required=Object.keys(KMMC.M).map(k=>KMMC.M[k].s).concat(['DB_SESSIONS','DB_SYSTEM_CONFIG','DB_ERROR_LOG','DB_EMPLOYEE_INVITES','DB_ACTIVITY_LOG','DB_LOGIN_LOG','DB_NOTIFICATIONS']);
  required.forEach(name=>{if(ss.getSheetByName(name))result.requiredSheets.push(name);else result.missingSheets.push(name);});
  result.healthy=result.missingSheets.length===0;
  activity_(actor,'DEVELOPER_DATABASE_TEST','system','database',result.healthy?'HEALTHY':'MISSING:'+result.missingSheets.join(','));
  return result;
}
function developerCreateBackup_(actor,q){
  needDeveloper_(actor);
  if(String(q.confirmation||'')!=='BACKUP KMMC DATABASE')throw Error('Type BACKUP KMMC DATABASE to confirm this operation.');
  const id=PropertiesService.getScriptProperties().getProperty(KMMC.DB_PROP);
  if(!id)throw Error('Database spreadsheet is not configured.');
  const source=DriveApp.getFileById(id),stamp=Utilities.formatDate(new Date(),'Asia/Kolkata','yyyyMMdd-HHmmss');
  const copy=source.makeCopy('KMMC_DATABASE_BACKUP_'+stamp);
  if(!copy||!copy.getId())throw Error('Backup creation failed.');
  activity_(actor,'DEVELOPER_DATABASE_BACKUP','system',copy.getId(),'Created '+copy.getName());
  return {created:true,name:copy.getName(),fileId:copy.getId(),url:copy.getUrl(),createdAt:iso_()};
}
function developerRepairClockoutTrigger_(actor,q){
  needDeveloper_(actor);
  if(String(q.confirmation||'')!=='REPAIR CLOCKOUT TRIGGER')throw Error('Type REPAIR CLOCKOUT TRIGGER to confirm this operation.');
  installAutoClockOutTrigger_();
  const matches=ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='autoCloseSessionsAtNinePm');
  if(matches.length!==1)throw Error('Trigger repair verification failed. Found '+matches.length+' matching triggers.');
  activity_(actor,'DEVELOPER_REPAIR_TRIGGER','system','autoCloseSessionsAtNinePm','Verified one 5-minute clock-out trigger');
  return {repaired:true,handler:'autoCloseSessionsAtNinePm',triggerCount:matches.length,verifiedAt:iso_()};
}

function pubUser_(u){return {id:u.id,username:u.username,role:u.role,name:u.name,email:u.email,phone:u.phone,clientId:u.clientId,employeeId:u.employeeId,status:u.status,approvalStatus:employeeApprovalStatus_(u),mustChangePassword:u.mustChangePassword===true||String(u.mustChangePassword).toUpperCase()==='TRUE',createdAt:u.createdAt,lastLoginAt:u.lastLoginAt};}
function publicRec_(k,r){if(k==='users')return pubUser_(r);const o={};Object.keys(r).forEach(x=>{if(!['passwordHash','salt'].includes(x))o[x]=r[x];});return o;}
function isAdminRole_(role){return ['ADMIN','OFFICE_ADMIN','SUPER_ADMIN','DEVELOPER'].includes(String(role||'').toUpperCase());}
function isAdmin_(u){return !!u&&isAdminRole_(u.role);}
function isSuperAdmin_(u){return !!u&&['SUPER_ADMIN','DEVELOPER'].includes(String(u.role||'').toUpperCase());}
function isDeveloper_(u){return !!u&&String(u.role||'').toUpperCase()==='DEVELOPER';}
function needAdmin_(u){if(!isAdmin_(u))throw Error('Administrator access required.');}
function needSuperAdmin_(u){if(!isSuperAdmin_(u))throw Error('Super Admin or Developer access required.');}
function needDeveloper_(u){if(!isDeveloper_(u))throw Error('Developer access required.');}

function db_(){const id=PropertiesService.getScriptProperties().getProperty(KMMC.DB_PROP);if(!id)throw Error('Set '+KMMC.DB_PROP+' in Script Properties.');return SpreadsheetApp.openById(id);}
function sheet_(name){const s=db_().getSheetByName(name);if(!s)throw Error('Missing '+name+'; run setupKmmcBackend().');return s;}
function rows_(k){return rawRows_(KMMC.M[k].s);}
function rawRows_(name){
  const v=sheet_(name).getDataRange().getValues();if(v.length<2)return [];
  const h=v[0].map(String),dateOnly=['workDate','startDate','dueDate','fromDate','toDate','joiningDate','dob','invoiceDate','collectionDate','expenseDate'];return v.slice(1).filter(r=>r.some(x=>x!==''&&x!=null)).map(r=>{const o={};h.forEach((x,i)=>{const value=r[i];o[x]=value instanceof Date&&dateOnly.includes(x)?Utilities.formatDate(value,'Asia/Kolkata','yyyy-MM-dd'):cell_(value);});return o;});
}
function append_(k,r){rawAppend_(KMMC.M[k].s,r);}
function rawAppend_(name,r){const sh=sheet_(name),h=sh.getRange(1,1,1,sh.getLastColumn()).getDisplayValues()[0];sh.appendRow(h.map(k=>r[k]==null?'':r[k]));}
function write_(k,id,r){rawWrite_(KMMC.M[k].s,id,r);}
function rawWrite_(name,id,r){const sh=sheet_(name),row=findRow_(sh,id);if(row<2)throw Error('Record not found.');const h=sh.getRange(1,1,1,sh.getLastColumn()).getDisplayValues()[0];sh.getRange(row,1,1,h.length).setValues([h.map(k=>r[k]==null?'':r[k])]);}
function findRow_(sh,id){if(sh.getLastRow()<2)return -1;const v=sh.getRange(2,1,sh.getLastRow()-1,1).getDisplayValues();for(let i=0;i<v.length;i++)if(String(v[i][0])===String(id))return i+2;return -1;}
function activity_(u,a,m,id,d){
  const now=iso_();
  try{rawAppend_('DB_ACTIVITY_LOG',{id:uid_(),userId:u.id,username:u.username,role:u.role,action:a,module:m,recordId:id,details:String(d||'').slice(0,500),createdAt:now});}catch(e){}
  if(String(u&&u.role||'').toUpperCase()==='EMPLOYEE')try{notifyOfficeAdminsOfEmployeeActivity_(u,a,m,id,d,now);}catch(e){logError_(e);}
}
function notifyOfficeAdminsOfEmployeeActivity_(actor,action,module,recordId,details,createdAt){
  const sheet=sheet_('DB_NOTIFICATIONS');ensureHeaders_(sheet,KMMC.M.notifications.h);
  const employees=rows_('employees'),employee=employees.find(x=>String(x.id)===String(actor.employeeId))||{};
  const users=rows_('users'),admins=users.filter(x=>String(x.role||'').toUpperCase()==='OFFICE_ADMIN'&&String(x.status||'ACTIVE').toUpperCase()==='ACTIVE');
  if(!admins.length)return;
  const moduleKey=String(module||''),id=String(recordId||'');
  let record=null;
  try{if(moduleKey==='auth')record=users.find(x=>String(x.id)===id)||null;else if(KMMC.M[moduleKey])record=rows_(moduleKey).find(x=>String(x.id)===id)||null;}catch(ignore){}
  const cleanRecord=record?JSON.parse(JSON.stringify(record)):null;
  if(cleanRecord){['passwordHash','salt','tokenHash','resumeBase64','base64Data'].forEach(k=>delete cleanRecord[k]);}
  const employeeSnapshot=employee?Object.assign({},employee):{};
  ['salary','approvalNote','approvedBy','profilePhotoFileId','resumeFileId'].forEach(k=>delete employeeSnapshot[k]);
  const detailsObject={action:String(action||''),module:moduleKey,recordId:id,details:String(details||''),employee:employeeSnapshot,record:cleanRecord,actor:{name:String(actor.name||actor.username||employee.name||'Employee'),username:String(actor.username||''),employeeCode:String(employee.employeeCode||''),employeeId:String(actor.employeeId||''),role:String(actor.role||'EMPLOYEE')}};
  const actionLabel=employeeActivityLabel_(action,moduleKey);
  const who=String(actor.name||actor.username||employee.name||'Employee');
  const message=(who+' '+actionLabel+(details?' · '+String(details):'')).slice(0,500);
  admins.forEach(admin=>{try{rawAppend_('DB_NOTIFICATIONS',{id:uid_(),userId:admin.id,title:actionLabel,message,type:'EMPLOYEE_ACTIVITY',relatedId:id,readAt:'',createdAt:createdAt||iso_(),module:moduleKey,recordId:id,actorName:who,employeeCode:String(employee.employeeCode||''),action:String(action||''),detailsJson:JSON.stringify(detailsObject)});}catch(ignore){}});
}
function employeeActivityLabel_(action,module){
  const map={LOGIN:'logged in',LOGOUT:'logged out',EMPLOYEE_SELF_REGISTER:'submitted employee registration',CLOCK_IN:'clocked in',CLOCK_OUT:'clocked out',BREAK_START:'started a break',BREAK_STOP:'ended a break',SUBMIT_PROFILE_UPDATE:'submitted a profile change request',SUBMIT_PROFILE_PHOTO:'submitted a profile photo',SUBMIT_WORKDONE_REVISION:'submitted workdone for approval',TASK_SUBMITTED_FOR_VERIFICATION:'submitted a task for verification',TASK_TIMER_START:'started an assignment',TASK_STATUS:'changed task status',CREATE_SUPPORT_TICKET:'raised a support request',QUICK_CREATE_CLIENT:'added a client',DRIVE_CREATE:'created a Drive item',DRIVE_UPLOAD:'uploaded a document',DRIVE_EDIT:'edited a Drive document',DRIVE_DELETE:'deleted a Drive item',UPLOAD_EMPLOYEE_RESUME:'uploaded a resume',PASSWORD_RESET:'reset the account password',CHANGE_PASSWORD:'changed the account password'};
  if(map[action])return map[action];
  const labels={tasks:'task / assignment',leave:'leave request',clients:'client record',documents:'document',time:'time entry',workdone:'workdone entry',supportTickets:'support request',profileChanges:'profile request',invoices:'invoice',collections:'collection'};
  const noun=labels[module]||String(module||'record').replace(/([A-Z])/g,' $1').toLowerCase();
  const verbs={CREATE:'created a',UPDATE:'updated a',DELETE:'deleted a'};
  if(verbs[action])return verbs[action]+' '+noun;
  const verb=String(action||'ACTIVITY').toLowerCase().replace(/_/g,' ');
  return verb.charAt(0).toUpperCase()+verb.slice(1)+(module?' · '+noun:'');
}
function adminEmployeeActivity_(admin){
  if(String(admin.role||'').toUpperCase()!=='OFFICE_ADMIN')throw Error('Office Admin access required.');
  ensureHeaders_(sheet_('DB_NOTIFICATIONS'),KMMC.M.notifications.h);
  return rows_('notifications').filter(x=>String(x.userId)===String(admin.id)&&String(x.type)==='EMPLOYEE_ACTIVITY').sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||''))).slice(0,100).map(x=>{let details={};try{details=JSON.parse(x.detailsJson||'{}');}catch(ignore){}return {id:x.id,title:x.title,message:x.message,type:x.type,relatedId:x.relatedId,readAt:x.readAt||'',createdAt:x.createdAt,module:x.module||'',recordId:x.recordId||'',actorName:x.actorName||'',employeeCode:x.employeeCode||'',action:x.action||'',details};});
}
function markAdminEmployeeActivityRead_(admin,q){
  if(String(admin.role||'').toUpperCase()!=='OFFICE_ADMIN')throw Error('Office Admin access required.');
  const id=String(q.id||''),n=rows_('notifications').find(x=>String(x.id)===id&&String(x.userId)===String(admin.id)&&String(x.type)==='EMPLOYEE_ACTIVITY');
  if(!n)throw Error('Activity notification not found.');
  if(!n.readAt){n.readAt=iso_();write_('notifications',n.id,n);}
  return {marked:true,id:n.id};
}
function loginLog_(id,n,result){try{rawAppend_('DB_LOGIN_LOG',{id:uid_(),userId:id,username:n,result,createdAt:iso_()});}catch(e){}}
function logError_(e){try{rawAppend_('DB_ERROR_LOG',{id:uid_(),action:'API',message:String(e&&e.message||e).slice(0,1000),createdAt:iso_()});}catch(x){}}
function hash_(p,s){return sha_(String(s)+'|'+String(p)+'|'+String(PropertiesService.getScriptProperties().getProperty(KMMC.SECRET_PROP)||''));}
function sha_(s){return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(s),Utilities.Charset.UTF_8));}
function configured_(){return !!PropertiesService.getScriptProperties().getProperty(KMMC.DB_PROP)&&!!PropertiesService.getScriptProperties().getProperty(KMMC.SECRET_PROP);}
function out_(x){return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);}
function uid_(){return Utilities.getUuid();}
function iso_(){return new Date().toISOString();}
function num_(x){const n=Number(x);return isFinite(n)?n:0;}
function round_(n){return Math.round((Number(n)+Number.EPSILON)*100)/100;}
function cell_(v){return v instanceof Date?v.toISOString():v;}
function ensureHeaders_(sh,required){const last=sh.getLastColumn();const existing=last?sh.getRange(1,1,1,last).getDisplayValues()[0].map(String):[];const missing=required.filter(h=>existing.indexOf(h)<0);if(missing.length)sh.getRange(1,last+1,1,missing.length).setValues([missing]);}
function nextCode_(module,prefix,start){const codes=rows_(module).map(r=>String(r.clientCode||r.employeeCode||''));let n=start;while(n<=99999&&codes.includes(prefix?prefix+String(n).padStart(5,'0'):String(n).padStart(5,'0')))n++;if(n>99999)throw Error('ID sequence exhausted.');return prefix?prefix+String(n).padStart(5,'0'):String(n).padStart(5,'0');}
function makeTempPassword_(){return Utilities.getUuid().replace(/-/g,'').slice(0,12)+'aA1!';}
function quickCreateClient_(u,q){
  if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const x=q.record||{},name=String(x.name||'').trim();if(!name)throw Error('Enter a client name.');
  const email=String(x.email||'').trim().toLowerCase(),phone=String(x.phone||'').trim();
  const existing=rows_('clients').find(c=>String(c.name||'').trim().toLowerCase()===name.toLowerCase());
  if(existing)return {client:publicRec_('clients',existing),existing:true};
  const now=iso_(),id=uid_(),code=nextCode_('clients','CL',1),r={id,clientCode:code,name,pan:String(x.pan||'').toUpperCase(),email,phone,gstin:'',address:'',city:'',state:'',pincode:'',majorHeads:'',otherWork:'',referenceName:'',assignedEmployeeId:String(u.employeeId),openingBalance:0,status:'ACTIVE',portalUsername:'',notes:'Added to shared client master from Workdone client picker',createdAt:now,updatedAt:now};
  append_('clients',r);activity_(u,'QUICK_CREATE_CLIENT','clients',id,code);return {client:publicRec_('clients',r),existing:false};
}
function createClient_(admin,q){needAdmin_(admin);const x=q.record||{};if(!String(x.name||'').trim())throw Error('Client name is required.');const email=String(x.email||'').trim().toLowerCase();if(email&&rows_('clients').some(r=>String(r.email||'').toLowerCase()===email))throw Error('A client with this email already exists.');const now=iso_(),id=uid_(),code=nextCode_('clients','CL',1);const r={id,clientCode:code,name:String(x.name).trim(),pan:String(x.pan||'').toUpperCase(),email,phone:String(x.phone||''),gstin:String(x.gstin||'').toUpperCase(),address:String(x.address||''),city:String(x.city||''),state:String(x.state||''),pincode:String(x.pincode||''),majorHeads:Array.isArray(x.majorHeads)?x.majorHeads.join(' | '):String(x.majorHeads||''),otherWork:String(x.otherWork||''),referenceName:String(x.referenceName||''),assignedEmployeeId:String(x.assignedEmployeeId||''),openingBalance:num_(x.openingBalance),status:String(x.status||'ACTIVE'),portalUsername:code,notes:String(x.notes||''),createdAt:now,updatedAt:now};append_('clients',r);const password=String(x.initialPassword||makeTempPassword_());const login=createUser_(admin,{record:{username:code,password,role:'CLIENT',name:r.name,email:r.email,phone:r.phone,clientId:id,mustChangePassword:true}});activity_(admin,'CREATE_CLIENT','clients',id,code);return {client:publicRec_('clients',r),portal:{username:login.username,initialPassword:password,mustChangePassword:true}};}
function updateClient_(admin,q){needAdmin_(admin);const id=String(q.id||''),old=rows_('clients').find(r=>r.id===id);if(!old)throw Error('Client not found.');const patch=q.record||{};['name','pan','email','phone','gstin','address','city','state','pincode','majorHeads','otherWork','referenceName','assignedEmployeeId','openingBalance','status','notes'].forEach(k=>{if(patch[k]!==undefined)old[k]=k==='pan'||k==='gstin'?String(patch[k]).toUpperCase():k==='majorHeads'&&Array.isArray(patch[k])?patch[k].join(' | '):patch[k];});if(!String(old.name||'').trim())throw Error('Client name is required.');old.updatedAt=iso_();write_('clients',id,old);const user=rows_('users').find(u=>u.role==='CLIENT'&&u.clientId===id);if(user){user.name=old.name;user.email=old.email;user.phone=old.phone;user.updatedAt=iso_();write_('users',user.id,user);}activity_(admin,'UPDATE_CLIENT','clients',id,old.clientCode);return publicRec_('clients',old);}
function deleteClient_(admin,q){needAdmin_(admin);const id=String(q.id||''),r=rows_('clients').find(x=>x.id===id);if(!r)throw Error('Client not found.');if(rows_('invoices').some(x=>x.clientId===id)||rows_('collections').some(x=>x.clientId===id))throw Error('Client has invoice/collection records. Mark inactive instead of deleting.');const user=rows_('users').find(x=>x.role==='CLIENT'&&x.clientId===id);if(user){user.status='INACTIVE';user.updatedAt=iso_();write_('users',user.id,user);}const sh=sheet_(KMMC.M.clients.s),row=findRow_(sh,id);if(row>1)sh.deleteRow(row);activity_(admin,'DELETE_CLIENT','clients',id,r.clientCode);return {deleted:true,clientCode:r.clientCode};}
function bulkImportClients_(admin,q){needAdmin_(admin);const input=Array.isArray(q.records)?q.records:[];if(!input.length)throw Error('No client rows supplied.');if(input.length>500)throw Error('Upload is limited to 500 clients at a time.');const created=[],errors=[];input.forEach((x,i)=>{try{const result=createClient_(admin,{record:x});created.push({row:i+2,clientCode:result.client.clientCode,name:result.client.name,username:result.portal.username,initialPassword:result.portal.initialPassword});}catch(e){errors.push({row:i+2,name:String(x.name||''),error:String(e.message||e)});}});return {createdCount:created.length,failedCount:errors.length,created,errors};}
/** Admin creates a one-time employee invitation. Link lifetime is exactly 48 hours. */
function createEmployeeInvite_(admin,q){
  needAdmin_(admin);
  const email=String(q.email||'').trim().toLowerCase(),base=String(q.registrationUrl||'').trim();
  if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('Enter a valid employee email address.');
  if(!/^https:\/\/[a-z0-9.-]+(?::[0-9]+)?(?:\/[a-z0-9._~/-]*)?$/i.test(base))throw Error('Registration page URL must be a clean HTTPS URL without query parameters.');
  if(rows_('employees').some(x=>String(x.email||'').trim().toLowerCase()===email))throw Error('An employee account already exists for this email.');
  const active=rawRows_('DB_EMPLOYEE_INVITES').find(x=>String(x.email||'').toLowerCase()===email&&String(x.status)==='SENT'&&new Date(x.expiresAt).getTime()>Date.now());
  if(active)throw Error('A valid registration invitation already exists for this email.');
  const token=uid_()+uid_(),now=new Date(),expires=new Date(now.getTime()+48*60*60*1000),url=base.split('?')[0].split('#')[0]+'?token='+encodeURIComponent(token);
  const invite={id:uid_(),email,tokenHash:sha_(token),expiresAt:expires.toISOString(),status:'SENT',createdAt:now.toISOString(),createdBy:admin.id,registeredEmployeeId:'',registeredAt:'',lastSentAt:now.toISOString()};
  rawAppend_('DB_EMPLOYEE_INVITES',invite);
  try{MailApp.sendEmail({to:email,subject:'KMMC Employee Registration Invitation',name:'K MAHESH MANICKHAM AND CO.',htmlBody:'<div style="font-family:Arial,sans-serif;color:#20364b;max-width:600px;margin:auto;padding:24px;border:1px solid #dce6ee;border-radius:12px"><h2 style="color:#17466b">Employee Registration</h2><p>You have been invited to complete your employee registration with <b>K MAHESH MANICKHAM AND CO.</b></p><p><a href="'+url+'" style="display:inline-block;background:#17679a;color:#fff;padding:12px 20px;border-radius:7px;text-decoration:none">Complete Registration</a></p><p>This secure link expires in <b>48 hours</b> and can be used only once.</p></div>',body:'Complete your KMMC employee registration using this link (valid for 48 hours): '+url});}
  catch(err){const sh=sheet_('DB_EMPLOYEE_INVITES'),row=findRow_(sh,invite.id);if(row>1)sh.deleteRow(row);throw Error('Invitation email could not be sent: '+String(err.message||err));}
  activity_(admin,'CREATE_EMPLOYEE_INVITE','employees',invite.id,email);
  return {sent:true,email,expiresAt:expires.toISOString(),status:'SENT'};
}
function getEmployeeInvite_(q){
  const token=String(q.token||'').trim();if(!token)throw Error('Registration link is invalid.');
  const invite=rawRows_('DB_EMPLOYEE_INVITES').find(x=>x.tokenHash===sha_(token));
  if(!invite||String(invite.status)!=='SENT')throw Error('Registration link is invalid or has already been used.');
  if(new Date(invite.expiresAt).getTime()<=Date.now())throw Error('This registration link has expired. Please contact KMMC for a new invitation.');
  return {valid:true,email:invite.email,expiresAt:invite.expiresAt};
}
function submitEmployeeRegistration_(q){
  const token=String(q.token||'').trim(),x=q.record||{};if(!token)throw Error('Registration link is invalid.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const invite=rawRows_('DB_EMPLOYEE_INVITES').find(v=>v.tokenHash===sha_(token));
    if(!invite||String(invite.status)!=='SENT')throw Error('This registration link is invalid or has already been used.');
    if(new Date(invite.expiresAt).getTime()<=Date.now())throw Error('This registration link has expired. Please contact KMMC for a new invitation.');
    const email=String(invite.email||'').trim().toLowerCase();
    if(rows_('employees').some(e=>String(e.email||'').trim().toLowerCase()===email))throw Error('An employee account already exists for this email.');
    const name=String(x.name||'').trim(),phone=String(x.phone||'').trim();
    if(!name)throw Error('Full name is required.');if(!phone)throw Error('Mobile number is required.');
    const now=iso_(),id=uid_(),code=nextCode_('employees','',10001);
    const r={id,employeeCode:code,name,email,phone,alternatePhone:String(x.alternatePhone||''),dob:String(x.dob||''),gender:String(x.gender||''),maritalStatus:String(x.maritalStatus||''),bloodGroup:String(x.bloodGroup||''),address:String(x.address||''),city:String(x.city||''),state:String(x.state||''),pincode:String(x.pincode||''),emergencyContactName:String(x.emergencyContactName||''),emergencyContactPhone:String(x.emergencyContactPhone||''),education:String(x.education||''),department:String(x.department||''),designation:String(x.designation||''),joiningDate:String(x.joiningDate||''),employmentType:String(x.employmentType||'FULL_TIME'),reportingTo:'',pan:String(x.pan||'').trim().toUpperCase(),aadhaarLast4:String(x.aadhaarLast4||'').replace(/\D/g,'').slice(-4),bankName:String(x.bankName||''),bankAccountLast4:String(x.bankAccountLast4||'').replace(/\D/g,'').slice(-4),ifsc:String(x.ifsc||'').trim().toUpperCase(),salary:0,resumeFileId:'',resumeUrl:'',status:'ACTIVE',notes:'',createdAt:now,updatedAt:now,approvalStatus:'PENDING_APPROVAL',approvalNote:'',approvedAt:'',approvedBy:''};
    append_('employees',r);
    const password=makeTempPassword_(),salt=uid_(),user={id:uid_(),username:code,passwordHash:hash_(password,salt),salt,role:'EMPLOYEE',name,email,phone,clientId:'',employeeId:id,status:'ACTIVE',mustChangePassword:true,createdAt:now,updatedAt:now,lastLoginAt:''};
    append_('users',user);
    invite.status='REGISTERED';invite.registeredEmployeeId=id;invite.registeredAt=now;rawWrite_('DB_EMPLOYEE_INVITES',invite.id,invite);
    activity_(user,'EMPLOYEE_SELF_REGISTER','employees',id,code);
    let credentialsSent=true;try{MailApp.sendEmail({to:email,subject:'KMMC Employee Portal Login Credentials',name:'K MAHESH MANICKHAM AND CO.',htmlBody:'<div style="font-family:Arial,sans-serif;color:#20364b;max-width:600px;margin:auto;padding:24px;border:1px solid #dce6ee;border-radius:12px"><h2 style="color:#17466b">Registration Submitted Successfully</h2><p>Your employee account has been created and is awaiting administrator approval. You can log in immediately with the credentials below. Employee actions remain restricted until approval.</p><p><b>Employee ID / Username:</b> '+code+'<br><b>Temporary Password:</b> '+password+'</p><p>Please change your password after your first login.</p><p><b>Current status:</b> Pending Approval</p></div>',body:'Your KMMC employee registration was submitted. Employee ID / Username: '+code+'. Temporary password: '+password+'. Change your password after first login. Your account is Pending Approval.'});}catch(mailError){credentialsSent=false;logError_(mailError);}
    const props=PropertiesService.getScriptProperties(),admins=rows_('users').filter(u=>isAdmin_(u)&&u.email),notify=String(props.getProperty('KMMC_ADMIN_NOTIFICATION_EMAIL')||admins[0]?.email||'').trim();
    if(notify){try{MailApp.sendEmail({to:notify,subject:'KMMC: Employee registration pending approval',body:'A new employee registration is awaiting approval. Employee: '+name+' ('+code+'), Email: '+email+'. Sign in to the KMMC Admin Portal and review Employees.'});}catch(ignore){}}
    return {submitted:true,employeeId:code,username:code,initialPassword:password,credentialsSent,approvalStatus:'PENDING_APPROVAL',message:credentialsSent?'Registration submitted. Login credentials have been sent to your email.':'Registration submitted. Save the credentials shown on this page; email delivery failed.'};
  }finally{lock.releaseLock();}
}
function listEmployeeInvites_(admin){
  needAdmin_(admin);return {records:rawRows_('DB_EMPLOYEE_INVITES').map(x=>({id:x.id,email:x.email,status:String(x.status)==='SENT'&&new Date(x.expiresAt).getTime()<=Date.now()?'EXPIRED':x.status,expiresAt:x.expiresAt,createdAt:x.createdAt,registeredAt:x.registeredAt,registeredEmployeeId:x.registeredEmployeeId})).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)))};
}
function setEmployeeApproval_(admin,q,status){
  needAdmin_(admin);const id=String(q.id||''),e=rows_('employees').find(x=>String(x.id)===id);if(!e)throw Error('Employee not found.');
  if(String(e.approvalStatus||'APPROVED').toUpperCase()!=='PENDING_APPROVAL')throw Error('This employee is not awaiting approval.');
  const next=String(status).toUpperCase(),reason=String(q.reason||'').slice(0,500);e.approvalStatus=next;e.approvalNote=reason;e.approvedAt=iso_();e.approvedBy=admin.id;e.updatedAt=iso_();write_('employees',id,e);
  const u=rows_('users').find(x=>x.role==='EMPLOYEE'&&String(x.employeeId)===id);
  if(u){u.status=next==='APPROVED'?'ACTIVE':'LOCKED';u.updatedAt=iso_();write_('users',u.id,u);}
  activity_(admin,next==='APPROVED'?'APPROVE_EMPLOYEE':'REJECT_EMPLOYEE','employees',id,e.employeeCode);
  if(u&&e.email){try{MailApp.sendEmail({to:e.email,subject:next==='APPROVED'?'KMMC Employee Account Approved':'KMMC Employee Registration Update',body:next==='APPROVED'?'Your KMMC employee account has been approved. You now have full access to the employee portal.':'Your KMMC employee registration was not approved. Please contact the KMMC administrator for details.'+(reason?' Reason: '+reason:'')});}catch(ignore){}}
  return {employee:publicRec_('employees',e),user:u?pubUser_(u):null};
}
function createEmployee_(admin,q){needAdmin_(admin);const x=q.record||{};if(!String(x.name||'').trim())throw Error('Employee name is required.');const now=iso_(),id=uid_(),code=nextCode_('employees','',10001),email=String(x.email||'').trim().toLowerCase();if(email&&rows_('employees').some(r=>String(r.email||'').toLowerCase()===email))throw Error('An employee with this email already exists.');const r={id,employeeCode:code,name:String(x.name).trim(),email,phone:String(x.phone||''),alternatePhone:String(x.alternatePhone||''),dob:String(x.dob||''),gender:String(x.gender||''),maritalStatus:String(x.maritalStatus||''),bloodGroup:String(x.bloodGroup||''),address:String(x.address||''),city:String(x.city||''),state:String(x.state||''),pincode:String(x.pincode||''),emergencyContactName:String(x.emergencyContactName||''),emergencyContactPhone:String(x.emergencyContactPhone||''),education:String(x.education||''),department:String(x.department||''),designation:String(x.designation||''),joiningDate:String(x.joiningDate||''),employmentType:String(x.employmentType||'FULL_TIME'),reportingTo:String(x.reportingTo||''),pan:String(x.pan||'').toUpperCase(),aadhaarLast4:String(x.aadhaarLast4||''),bankName:String(x.bankName||''),bankAccountLast4:String(x.bankAccountLast4||''),ifsc:String(x.ifsc||'').toUpperCase(),salary:num_(x.salary),resumeFileId:'',resumeUrl:'',status:String(x.status||'ACTIVE'),notes:String(x.notes||''),createdAt:now,updatedAt:now};if(x.resumeBase64){const saved=saveEmployeeResume_(r,x);r.resumeFileId=saved.id;r.resumeUrl=saved.url;}append_('employees',r);const password=String(x.initialPassword||makeTempPassword_()),username=code;const login=createUser_(admin,{record:{username,password,role:'EMPLOYEE',name:r.name,email:r.email,phone:r.phone,employeeId:id,mustChangePassword:true}});activity_(admin,'CREATE_EMPLOYEE','employees',id,code);return {employee:publicRec_('employees',r),portal:{username:login.username,initialPassword:password,mustChangePassword:true}};}
function bulkImportEmployees_(admin,q){needAdmin_(admin);const input=Array.isArray(q.records)?q.records:[];if(!input.length)throw Error('No employee rows supplied.');if(input.length>500)throw Error('Upload is limited to 500 employees at a time.');const created=[],errors=[];input.forEach((x,i)=>{try{const result=createEmployee_(admin,{record:x});created.push({row:i+2,employeeCode:result.employee.employeeCode,name:result.employee.name,username:result.portal.username,initialPassword:result.portal.initialPassword});}catch(e){errors.push({row:i+2,name:String(x.name||''),error:String(e.message||e)});}});return {createdCount:created.length,failedCount:errors.length,created,errors};}
function updateEmployee_(admin,q){needAdmin_(admin);const id=String(q.id||''),old=rows_('employees').find(r=>r.id===id);if(!old)throw Error('Employee not found.');const p=q.record||{};if(p.resumeBase64){const saved=saveEmployeeResume_(old,p);old.resumeFileId=saved.id;old.resumeUrl=saved.url;}Object.keys(old).forEach(k=>{if(p[k]!==undefined&&!['id','employeeCode','createdAt','resumeFileId','resumeUrl','resumeBase64','resumeName','resumeMimeType','initialPassword'].includes(k))old[k]=p[k];});old.updatedAt=iso_();write_('employees',id,old);const u=rows_('users').find(x=>x.role==='EMPLOYEE'&&x.employeeId===id);if(u){u.name=old.name;u.email=old.email;u.phone=old.phone;u.updatedAt=iso_();write_('users',u.id,u);}activity_(admin,'UPDATE_EMPLOYEE','employees',id,old.employeeCode);return publicRec_('employees',old);}
function deleteEmployee_(admin,q){needAdmin_(admin);const id=String(q.id||''),r=rows_('employees').find(x=>x.id===id);if(!r)throw Error('Employee not found.');if(rows_('tasks').some(x=>x.employeeId===id)||rows_('time').some(x=>x.employeeId===id))throw Error('Employee has work/time records. Mark inactive instead of deleting.');const u=rows_('users').find(x=>x.role==='EMPLOYEE'&&x.employeeId===id);if(u){u.status='INACTIVE';u.updatedAt=iso_();write_('users',u.id,u);}const sh=sheet_(KMMC.M.employees.s),row=findRow_(sh,id);if(row>1)sh.deleteRow(row);activity_(admin,'DELETE_EMPLOYEE','employees',id,r.employeeCode);return {deleted:true,employeeCode:r.employeeCode};}
function saveEmployeeResume_(emp,x){const props=PropertiesService.getScriptProperties(),rootId=props.getProperty('KMMC_EMPLOYEE_FOLDER_ID')||props.getProperty('KMMC_DOCUMENTS_FOLDER_ID');if(!rootId)throw Error('Set KMMC_EMPLOYEE_FOLDER_ID or KMMC_DOCUMENTS_FOLDER_ID in Script Properties to the Google Drive parent folder ID.');const root=DriveApp.getFolderById(rootId),resumeFolders=root.getFoldersByName('Resume'),resumeRoot=resumeFolders.hasNext()?resumeFolders.next():root.createFolder('Resume'),personFolders=resumeRoot.getFoldersByName(emp.employeeCode+' - '+emp.name),person=personFolders.hasNext()?personFolders.next():resumeRoot.createFolder(emp.employeeCode+' - '+emp.name);const name=String(x.resumeName||('Resume - '+emp.name)),mime=String(x.resumeMimeType||'application/pdf'),b64=String(x.resumeBase64||'').replace(/^data:[^,]*,/,'');if(!b64||b64.length>8*1024*1024)throw Error('Resume upload is required and must be under about 8 MB.');const file=person.createFile(Utilities.newBlob(Utilities.base64Decode(b64),mime,name));return {id:file.getId(),url:file.getUrl()};}



/**
 * Run this function manually once from the Apps Script editor as the Web App owner.
 * Google will prompt for the external_request OAuth scope. After approval, redeploy
 * the existing Web App as a new version so gstinLookup_ can call GSTVerify.
 */
function authorizeGstVerifyExternalRequests(){
  const response=UrlFetchApp.fetch('https://www.google.com/generate_204',{
    method:'get',
    muteHttpExceptions:true,
    followRedirects:true
  });
  const status=response.getResponseCode();
  if(status<200||status>=400)throw Error('External request authorization test returned HTTP '+status+'.');
  return 'External HTTP request permission is authorized. You can now redeploy the KMMC Web App.';
}

/** Store each signed-in user's dashboard configuration in the central KMMC database. */
function employeePreferenceSheet_(){
  const ss=db_(),name='DB_EMPLOYEE_PREFERENCES',headers=['employeeId','userId','autoClockIn','updatedAt'];
  let sh=ss.getSheetByName(name);
  if(!sh){sh=ss.insertSheet(name);sh.appendRow(headers);sh.setFrozenRows(1);}
  else ensureHeaders_(sh,headers);
  return sh;
}
function getMyEmployeePreferences_(u){
  if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const rows=employeePreferenceSheet_().getDataRange().getDisplayValues();
  const row=rows.slice(1).find(r=>String(r[0])===String(u.employeeId));
  return {autoClockIn:!!row&&String(row[2]).toUpperCase()==='TRUE'};
}
function saveMyEmployeePreferences_(u,q){
  if(u.role!=='EMPLOYEE'||!u.employeeId)throw Error('Employee access required.');
  const enabled=q.autoClockIn===true||String(q.autoClockIn).toUpperCase()==='TRUE';
  const sh=employeePreferenceSheet_(),rows=sh.getDataRange().getDisplayValues();
  const index=rows.findIndex((r,i)=>i>0&&String(r[0])===String(u.employeeId));
  const values=[String(u.employeeId),String(u.id),enabled?'TRUE':'FALSE',iso_()];
  if(index>0)sh.getRange(index+1,1,1,4).setValues([values]);else sh.appendRow(values);
  activity_(u,'SAVE_EMPLOYEE_PREFERENCES','settings',String(u.employeeId),'Auto Clock-in '+(enabled?'enabled':'disabled'));
  return {saved:true,autoClockIn:enabled};
}
function dashboardPreferenceSheet_(){
  const ss=db_(),name='DB_DASHBOARD_PREFERENCES',headers=['userId','preferences','updatedAt'];
  let sh=ss.getSheetByName(name);
  if(!sh){sh=ss.insertSheet(name);sh.appendRow(headers);sh.setFrozenRows(1);}
  else ensureHeaders_(sh,headers);
  return sh;
}
function getDashboardPreferences_(actor){
  const sh=dashboardPreferenceSheet_(),rows=sh.getDataRange().getDisplayValues();
  const row=rows.slice(1).find(r=>String(r[0])===String(actor.id));
  if(!row||!row[1])return {preferences:null};
  try{return {preferences:JSON.parse(row[1])};}catch(_){return {preferences:null};}
}
function saveDashboardPreferences_(actor,q){
  const role=String(actor.role||'').toUpperCase();
  if(!['EMPLOYEE','ADMIN','OFFICE_ADMIN','SUPER_ADMIN','DEVELOPER'].includes(role))throw Error('Dashboard preferences are unavailable for this account.');
  const allowed=['working','pending','due','new','review','completed','waitingClient','cancelled','tomorrow'];
  const input=q.preferences||{},requested=Array.isArray(input.order)?input.order.map(String):[];
  const order=[...new Set(requested.filter(k=>allowed.includes(k))),...allowed.filter(k=>!requested.includes(k))];
  const colors={};allowed.forEach(k=>{const color=String(input.colors&&input.colors[k]||'');if(/^#[0-9a-f]{6}$/i.test(color))colors[k]=color.toUpperCase();});
  const preferences={version:1,order,colors,showViewMore:input.showViewMore!==false};
  const sh=dashboardPreferenceSheet_(),rows=sh.getDataRange().getDisplayValues();
  const index=rows.findIndex((r,i)=>i>0&&String(r[0])===String(actor.id));
  const record=[actor.id,JSON.stringify(preferences),iso_()];
  if(index>0)sh.getRange(index+1,1,1,3).setValues([record]);else sh.appendRow(record);
  activity_(actor,'SAVE_DASHBOARD_PREFERENCES','settings',actor.id,'Saved dashboard layout and card colours');
  return {saved:true,preferences};
}
