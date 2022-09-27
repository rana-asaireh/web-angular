import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgenciesListV2Component } from './agencies-list-v2.component';

describe('AgenciesListV2Component', () => {
	let component: AgenciesListV2Component;
	let fixture: ComponentFixture<AgenciesListV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgenciesListV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgenciesListV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
