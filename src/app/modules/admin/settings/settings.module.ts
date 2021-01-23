import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsRoutingModule } from './settings-routing.module';
import { ThemeComponent } from './theme/theme.component';
import { SharedModule } from '../../../shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { InputColorComponent } from './theme/input-color/input-color.component';
import { ThemeFormComponent } from './theme/theme-form/theme-form.component';

@NgModule({
    declarations: [
        ThemeComponent,
        InputColorComponent,
        ThemeFormComponent
    ],
    imports: [
        CommonModule,
        SettingsRoutingModule,
        SharedModule,
        ReactiveFormsModule
    ],
})
export class SettingsModule { }
