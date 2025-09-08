export interface HrAvatarIntegrationItemResponse {
	TestName: string;
	TestNameEnglish: string;
	TestTypeId: string;
	TestTypeName: string;
	TestId: string;
	langstr: string;
	HtmlDescription: string;
	OnetSoc: any;
	OnetVersion?: string;
	IconUrl: string;
	Credits: string;
	Competencies: { Competency: Competency[] };
	Activities: Activities;
}

export interface Competency {
	CompetencyName: string;
	CompetencyNameEnglish: string;
	CompetencyType: string;
	CompetencyTypeName: string;
	CompetencyDescription: string;
}

export interface Activities {
	Activity?: string[];
}

export interface HrAvatarIntegrationStatusResult {
	AssessmentResult: AssessmentResult;
	Summary: Summary;
}

export interface IdValue {
	name: string;
	$t: string;
}

export interface Summary {
	assessment_name?: string;
	results_url?: string;
	report_pdf_file?: string;
	feedback_pdf_file?: string;
	battery_overall_score?: number;
	completed_at?: string;
}

export interface AssessmentResult {
	AssessmentStatusTypeId: string;
	AssessmentStatusTypeName: string;
	ClientId: { IdValue: IdValue };
	ClientOrderId: { IdValue: IdValue };
	AssessmentSubject: AssessmentSubject;
	AssessmentStatus: AssessmentStatus;
	Results: Results;
	UserArea: UserArea;
}

export interface AssessmentSubject {
	SubjectId: { IdValue: IdValue[] };
	PersonName: PersonName;
	AssessmentPersonDescriptors: AssessmentPersonDescriptors;
}

export interface PersonName {
	GivenName: string;
}

export interface AssessmentPersonDescriptors {
	BiologicalDescriptors: BiologicalDescriptors;
}

export interface BiologicalDescriptors {
	NationalityCode: string;
	LanguageCode: string;
}

export interface AssessmentStatus {
	BatteryOverallScore: string;
	BatteryResultsViewUrl: string;
	Status: string;
	StatusCode: string;
	StatusName: string;
	StatusDate: string;
	LastAccessDate: string;
	PercentComplete: string;
}

export interface Results {
	LangStr: string;
	Profile: string;
	ProfileEnglish: string;
	AssessmentCompleteDate: string;
	AssessmentId: string;
	AssessmentOverallResult: AssessmentOverallResult;
	DetailResult: DetailResult[];
}

export interface AssessmentOverallResult {
	ConsumerProductTypeId: string;
	ProductTypeId: string;
	HideOverall: string;
	HideOverallNumeric: string;
	HideOverallText: string;
	HideDetail: string;
	HideDetailNumeric: string;
	HideDetailText: string;
	ScoreNumeric: string;
	ScoreText: string;
	Interval: string;
	PercentileAllApprox: string;
	ResultsViewUrl: string;
	IdValue: IdValue;
}

export interface DetailResult {
	IdValue: IdValue[];
	ScoreNumeric: string;
	ScoreText: string;
	Interval: string;
	metascores?: Metascores;
}

export interface Metascores {
	name4: string;
	score4: string;
	name5: string;
	score5: string;
	name6: string;
	score6: string;
	score7: string;
	score10: string;
	score11: string;
}

export interface UserArea {
	TestKey: string;
	IdValue: IdValue[];
}
