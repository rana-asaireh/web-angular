import { NgModule } from '@angular/core';
import { SharedModule } from '@shared/shared.module';
import { CommonModule } from '@angular/common';
import { HrAvatarStageComponent } from './hr-avatar-stage/hr-avatar-stage.component';
import { HrAvatarIntegrationItemComponent } from './hr-avatar-integration-item/hr-avatar-integration-item.component';

@NgModule({
	declarations: [HrAvatarStageComponent, HrAvatarIntegrationItemComponent],
	exports: [HrAvatarStageComponent, HrAvatarIntegrationItemComponent],
	imports: [CommonModule, SharedModule],
})
export class HrAvatarIntegrationModule {}
