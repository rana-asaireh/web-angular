import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SelectOrgTypeComponent } from './select-org-type/select-org-type.component';
import { SubmitOrgStructureComponent } from './submit-org-structure/submit-org-structure.component';

const routes: Routes = [
    {path: '', component: SelectOrgTypeComponent},
    {path: 'create', component: SubmitOrgStructureComponent},
    { path: 'update/:id', component: SubmitOrgStructureComponent },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class OrgStructureRoutingModule { }
