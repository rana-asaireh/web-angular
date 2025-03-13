import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SalaryScaleLevelsDropdownsComponent } from './salary-scale-levels-dropdowns/salary-scale-levels-dropdowns.component';
import { SharedModule } from '@shared/shared.module';

@NgModule({
	declarations: [SalaryScaleLevelsDropdownsComponent],
	imports: [CommonModule, SharedModule],
	exports: [SalaryScaleLevelsDropdownsComponent],
})
export class SalaryScaleModule {}
