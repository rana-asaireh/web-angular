import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchModule } from './search/search.module';
import { JobsV2Module } from './jobs/jobs-v2.module';
import { AgenciesModule } from './agencies-module/agencies.module';

@NgModule({
	declarations: [],
	imports: [CommonModule, SearchModule, JobsV2Module, AgenciesModule],
})
export class V2Module {}
