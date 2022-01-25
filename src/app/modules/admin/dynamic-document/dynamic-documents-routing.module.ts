import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SubmitDynamicDocumentComponent } from './submit-dynamic-document/submit-dynamic-document.component';
import { DynamicDocumentsListComponent } from './dynamic-documents-list/dynamic-documents-list.component';

const routes: Routes = [
	{ path: '', component: DynamicDocumentsListComponent },
	{ path: 'create', component: SubmitDynamicDocumentComponent },
	{ path: 'update/:id', component: SubmitDynamicDocumentComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class DynamicDocumentsRoutingModule {}
