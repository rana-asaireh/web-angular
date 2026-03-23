import { NgModule } from '@angular/core';
import { TablerIconsModule } from 'angular-tabler-icons';
import {
	IconDashboard,
	IconBriefcase,
	IconFolder,
	IconBuilding,
	IconUser,
	IconSchool,
	IconSettings,
	IconHelp,
	IconBell,
	IconLocation,
	IconLayoutGrid,
	IconWorld,
	IconClock,
} from 'angular-tabler-icons/icons';

const icons = {
	IconDashboard,
	IconBriefcase,
	IconFolder,
	IconBuilding,
	IconUser,
	IconSchool,
	IconSettings,
	IconHelp,
	IconBell,
	IconLocation,
	IconLayoutGrid,
	IconWorld,
	IconClock,
};

@NgModule({
	imports: [TablerIconsModule.pick(icons)],
	exports: [TablerIconsModule],
})
export class IconsModule {}
