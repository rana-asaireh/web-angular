export interface SectionsParamsJobAnalytics {
	jobsVsApplicationsParams: { [key: string]: string | string[] };
	jobsByCountriesAndCities: { [key: string]: string | string[] };
	vacancyAnalysisParams: { [key: string]: string | string[] };
	currentHiringStatusParams: { [key: string]: string | string[] };
	funnelAnalytics: { [key: string]: string | string[] };
	recruitmentConversions: { [key: string]: string | string[] };
	lastStageStatusParams: { [key: string]: string | string[] };
	hiringStatusEmployerParams?: { [key: string]: string | string[] };
	lastStageStatusEmployerParams?: { [key: string]: string | string[] };
}
