import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TalentHubEmployersComponent } from './talent-hub-employers.component';

describe('TalentHubEmployersComponent', () => {
	let component: TalentHubEmployersComponent;
	let fixture: ComponentFixture<TalentHubEmployersComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TalentHubEmployersComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(TalentHubEmployersComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
