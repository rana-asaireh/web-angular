import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobSeekerComponent } from './job-seeker.component';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { SectorsComponent } from './sectors/sectors.component';
import { FunctionalAreasComponent } from './functional-area/functional-areas.component';
import { CountriesAndCitiesComponent } from './countries-and-cities/countries-and-cities.component';

@NgModule({
	declarations: [JobSeekerComponent, SectorsComponent, FunctionalAreasComponent, CountriesAndCitiesComponent],
	imports: [CommonModule, RouterModule, SharedModule],
})
export class JobSeekerModule {}
