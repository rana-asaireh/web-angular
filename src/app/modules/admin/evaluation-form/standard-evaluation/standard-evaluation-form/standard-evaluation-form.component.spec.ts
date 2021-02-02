import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { StandardEvaluationFormComponent } from './standard-evaluation-form.component';
import { HttpClientModule } from '@angular/common/http';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

describe('StandardEvaluationFormComponent', () => {
	let component: StandardEvaluationFormComponent;
	let fixture: ComponentFixture<StandardEvaluationFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StandardEvaluationFormComponent],
			imports: [TranslateModule.forRoot(), HttpClientModule],
			providers: [NgbActiveModal],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StandardEvaluationFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
