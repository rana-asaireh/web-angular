import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyWrapperComponent } from './agency-wrapper.component';

describe('AgencyWrapperComponent', () => {
	let component: AgencyWrapperComponent;
	let fixture: ComponentFixture<AgencyWrapperComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencyWrapperComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencyWrapperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
