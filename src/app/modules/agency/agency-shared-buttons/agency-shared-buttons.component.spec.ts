import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencySharedButtonsComponent } from './agency-shared-buttons.component';

describe('AgencySharedButtonsComponent', () => {
	let component: AgencySharedButtonsComponent;
	let fixture: ComponentFixture<AgencySharedButtonsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencySharedButtonsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencySharedButtonsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
