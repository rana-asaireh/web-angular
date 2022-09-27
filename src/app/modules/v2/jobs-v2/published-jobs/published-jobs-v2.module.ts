import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';
import { PublishedPostWrapperV2Component } from './components/published-post-wrapper-v2/published-post-wrapper-v2.component';

@NgModule({
	declarations: [PublishedPostWrapperV2Component],
	imports: [CommonModule, SearchV2Module, ManPowerPlanModule, SharedModule, NgbModule],
})
export class PublishedJobsV2Module {}
