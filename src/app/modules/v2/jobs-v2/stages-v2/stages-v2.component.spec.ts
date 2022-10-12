import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StagesV2Component } from './stages-v2.component';

describe('StagesV2Component', () => {
	let component: StagesV2Component;
	let fixture: ComponentFixture<StagesV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StagesV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StagesV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
