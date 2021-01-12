import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthenticatedLayoutComponent } from './authenticated-layout/authenticated-layout.component';
import { PageNotFoundLayoutComponent } from './page-not-found-layout/page-not-found-layout.component';
import { UnauthenticatedLayoutComponent } from './unauthenticated-layout/unauthenticated-layout.component';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../shared/components/header/header.component';

@NgModule({
    declarations: [AuthenticatedLayoutComponent, PageNotFoundLayoutComponent, UnauthenticatedLayoutComponent, HeaderComponent],
    imports: [CommonModule, RouterModule],
})
export class LayoutModule {}
