import { withInstall } from '../_util/withInstall'
import FormVue from './Form.vue'
import FormItemVue from './FormItem.vue'
import { useForm, useFormInstance } from './useForm'

export type * from './interface'

export { useForm, useFormInstance }

export const FormItem = withInstall(FormItemVue, 'AmFormItem')

const Form = withInstall(FormVue, 'AmForm', { Item: FormItem, useForm, useFormInstance })

export default Form
