import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { VisaDetailsComponent } from './visa-management-list/visa-management-item/visa-details/visa-details.component';
import { VisaImgComponent } from './visa-management-list/visa-management-item/visa-img/visa-img.component';

@NgModule({
	declarations: [VisaDetailsComponent, VisaImgComponent],
	imports: [CommonModule, SharedModule, ReactiveFormsModule],
})
export class VisaManagementModule {}
