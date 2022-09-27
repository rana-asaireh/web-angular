import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyV2Component } from './agency-v2.component';

describe('AgencyV2Component', () => {
	let component: AgencyV2Component;
	let fixture: ComponentFixture<AgencyV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencyV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencyV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
