import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '@shared/shared.module';
import { DynamicDocumentsListComponent } from './dynamic-documents-list/dynamic-documents-list.component';
import { DynamicDocumentsRoutingModule } from './dynamic-documents-routing.module';
import { SubmitDynamicDocumentComponent } from './submit-dynamic-document/submit-dynamic-document.component';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
	declarations: [DynamicDocumentsListComponent, SubmitDynamicDocumentComponent],
	imports: [
		CommonModule,
		SharedModule,
		NgbModule,
		DynamicDocumentsRoutingModule,
		ReactiveFormsModule,
		NgbTooltipModule,
	],
})
export class DynamicDocumentsModule {}
