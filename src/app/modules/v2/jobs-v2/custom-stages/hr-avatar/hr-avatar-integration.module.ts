import { NgModule } from '@angular/core';
import { SharedModule } from '@shared/shared.module';
import { CommonModule } from '@angular/common';
import { HrAvatarStageComponent } from './hr-avatar-stage/hr-avatar-stage.component';
import { HrAvatarStatusItemComponent } from './hr-avatar-status-item/hr-avatar-status-item.component';

@NgModule({
	declarations: [HrAvatarStageComponent, HrAvatarStatusItemComponent],
	exports: [HrAvatarStageComponent, HrAvatarStatusItemComponent],
	imports: [CommonModule, SharedModule],
})
export class HrAvatarIntegrationModule {}
