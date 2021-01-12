import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthenticatedLayoutComponent } from './authenticated-layout/authenticated-layout.component';
import { PageNotFoundLayoutComponent } from './page-not-found-layout/page-not-found-layout.component';
import { UnauthenticatedLayoutComponent } from './unauthenticated-layout/unauthenticated-layout.component';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../shared/shared.module';

@NgModule({
    declarations: [AuthenticatedLayoutComponent, PageNotFoundLayoutComponent, UnauthenticatedLayoutComponent],
    imports: [CommonModule, RouterModule, SharedModule],
})
export class LayoutModule {}
