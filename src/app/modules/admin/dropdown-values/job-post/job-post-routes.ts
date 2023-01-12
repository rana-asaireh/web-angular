import { Routes } from '@angular/router';
import { AgeGroupsComponent } from '../age-groups/age-groups.component';
import { BenefitsComponent } from '../benifts/benefits.component';
import { CertificatesComponent } from '../certificates/certificates.component';
import { ContractPeriodsComponent } from '../contract-periods/contract-periods.component';
import { ContractTypesComponent } from '../contract-types/contract-types.component';
import { CountriesAndCitiesComponent } from '../countries-and-cities/countries-and-cities.component';
import { DepartmentsComponent } from '../departments/departments.component';
import { EducationLevelsComponent } from '../education-levels/education-levels.component';
import { ExperienceLevelsComponent } from '../experience-levels/experience-levels.component';
import { FunctionalAreasComponent } from '../functional-area/functional-areas.component';
import { GendersComponent } from '../genders/genders.component';
import { HospitalsComponent } from '../hospitals/hospitals.component';
import { JobTypesComponent } from '../job-types/job-types.component';
import { LanguagesComponent } from '../languages/languages.component';
import { MaritalStatusesComponent } from '../marital-status/marital-statuses.component';
import { NoticePeriodsComponent } from '../notice-periods/notice-periods.component';
import { RejectionReasonsComponent } from '../rejection-reasons/rejection-reasons.component';
import { SectorsComponent } from '../sectors/sectors.component';
import { SkillsComponent } from '../skills/skills.component';
import { StudyMajorsComponent } from '../study-majors/study-majors.component';
import { UniversitiesComponent } from '../universities/universities.component';
import { VisaStatusesComponent } from '../visa-status/visa-statuses.component';

const routes: Routes = [
	{ path: 'sectors', component: SectorsComponent },
	{ path: 'functional-areas', component: FunctionalAreasComponent },
	{ path: 'departments', component: DepartmentsComponent },
	{ path: 'countries-and-cities', component: CountriesAndCitiesComponent },
	{ path: 'education-levels', component: EducationLevelsComponent },
	{ path: 'job-types', component: JobTypesComponent },
	{ path: 'universities', component: UniversitiesComponent },
	{ path: 'study-majors', component: StudyMajorsComponent },
	{ path: 'experience-level', component: ExperienceLevelsComponent },
	{ path: 'genders', component: GendersComponent },
	{ path: 'marital-status', component: MaritalStatusesComponent },
	{ path: 'visa-status', component: VisaStatusesComponent },
	{ path: 'skills', component: SkillsComponent },
	{ path: 'languages', component: LanguagesComponent },
	{ path: 'benefits', component: BenefitsComponent },
	{ path: 'age-groups', component: AgeGroupsComponent },
	{ path: 'certificates', component: CertificatesComponent },
	{ path: 'notice-periods', component: NoticePeriodsComponent },
	{ path: 'rejection-reasons', component: RejectionReasonsComponent },
	{ path: 'hospitals', component: HospitalsComponent },
	{ path: 'contract-types', component: ContractTypesComponent },
	{ path: 'contract-periods', component: ContractPeriodsComponent },
];

export default routes;
