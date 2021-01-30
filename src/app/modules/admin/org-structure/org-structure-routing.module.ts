import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { OrganizationsListComponent } from './organizations-list/organizations-list.component';
import { SubmitOrgStructureComponent } from './submit-org-structure/submit-org-structure.component';

const routes: Routes = [
    {path: '', component: OrganizationsListComponent},
    {path: 'create', component: SubmitOrgStructureComponent},
    { path: 'update/:id', component: SubmitOrgStructureComponent },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class OrgStructureRoutingModule { }
