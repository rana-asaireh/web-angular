import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationSubStagesComponent } from './application-sub-stages.component';

describe('ApplicationSubStagesComponent', () => {
	let component: ApplicationSubStagesComponent;
	let fixture: ComponentFixture<ApplicationSubStagesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicationSubStagesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicationSubStagesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
