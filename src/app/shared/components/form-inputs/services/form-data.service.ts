import {InputBase} from '../input-base';
import {TextBox} from '../components/text-box/text-box';
// import {Dropdown} from '../components/dropdown/dropdown';
// import {Checkbox} from '../components/checkbox/checkbox';
// import {Datepicker} from '../components/datepicker';
// import {TextArea} from '../components/textarea/textarea';
import {of} from 'rxjs';

export class FormDataService extends InputBase<string>{

  getInputs = () => {
    const schema: InputBase<string>[] = [
      new TextBox({
        key: 'firstName',
        label: 'First name',
        value: '',
        validation : {
          required: true,
          min: 2,
          max: 50,
        },
      }),
      // new TextBox({
      //   key: 'password',
      //   label: 'Password',
      //   type: 'password',
      //   validation : {
      //     required: true,
      //     min: 5
      //   },
      // }),
      // new Dropdown({
      //   key: 'multiple',
      //   label: 'Multiple',
      //   options: [
      //     {id: 1, key: 'solid', value: 'Solid'},
      //     {id: 2, key: 'great', value: 'Great'},
      //     {id: 3, key: 'good', value: 'Good'},
      //     {id: 4, key: 'unproven', value: 'Unproven'}
      //   ],
      //   config: {
      //     multiple: true
      //   }
      // }),
      // new Dropdown({
      //   key: 'brave',
      //   label: 'Rating',
      //   options: [
      //     {id: 1, key: 'solid', value: 'Solid'},
      //     {id: 2, key: 'great', value: 'Great'},
      //     {id: 3, key: 'good', value: 'Good'},
      //     {id: 4, key: 'unproven', value: 'Unproven'}
      //   ]
      // }),
      // new Dropdown({
      //   key: 'multiple',
      //   label: 'Multiple',
      //   options: [
      //     {id: 1, key: 'solid', value: 'Solid'},
      //     {id: 2, key: 'great', value: 'Great'},
      //     {id: 3, key: 'good', value: 'Good'},
      //     {id: 4, key: 'unproven', value: 'Unproven'}
      //   ],
      //   config: {
      //     multiple: true
      //   }
      // }),
      // new Checkbox({
      //   key: 'rememberMe',
      //   label: 'Remember Me',
      //   type: 'email'
      // }),
      // new Datepicker({
      //   key: 'startDate',
      //   label: 'Start Date'
      // }),
      // new TextArea({
      //   key: 'desc',
      //   label: 'Description',
      //   config: {
      //     rows: 4
      //   }
      // })
    ];

    return of(schema);
  }
}
