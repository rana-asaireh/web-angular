import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { JobsBudgetVacanciesV2Component } from './components/jobs-budget-vacancies-v2/jobs-budget-vacancies-v2.component';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';
import { JobsBudgetVacancyApprovalV2Component } from './components/jobs-budget-vacancy-approval-v2/jobs-budget-vacancy-approval-v2.component';

@NgModule({
	declarations: [JobsBudgetVacanciesV2Component, JobsBudgetVacancyApprovalV2Component],
	imports: [CommonModule, SearchV2Module, SharedModule, ManPowerPlanModule, NgbModule],
})
export class JobsBudgetVacanciesV2Module {}
