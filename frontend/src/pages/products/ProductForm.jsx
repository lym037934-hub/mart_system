import { useEffect, useState } from 'react'
import { Image as ImageIcon, X } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import Select from '../../components/ui/Select.jsx'

const imageTypes = ['image/jpeg', 'image/png', 'image/webp']
const imageExtensions = /\.(jpe?g|png|webp)$/i
const maxImageSize = 2 * 1024 * 1024

function getInitialValues(product) {
  return {
    barcode: product?.barcode ?? '',
    name: product?.name ?? '',
    categoryId: product ? String(product.categoryId) : '',
    supplierId: product?.supplierId ? String(product.supplierId) : '',
    costPrice: product ? String(product.costPrice) : '',
    sellingPrice: product ? String(product.sellingPrice) : '',
    imageUrl: product?.imageUrl ?? null,
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Could not read the selected image.'))
        return
      }
      resolve(reader.result)
    }
    reader.onerror = () => reject(new Error('Could not read the selected image.'))
    reader.readAsDataURL(file)
  })
}

function ProductForm({ product, products, categories, suppliers, onSave, onSaved, onCancel }) {
  const [values, setValues] = useState(() => getInitialValues(product))
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    return () => {
      if (imagePreview?.url) URL.revokeObjectURL(imagePreview.url)
    }
  }, [imagePreview])

  function validateField(field, currentValues = values) {
    if (field === 'barcode') {
      const barcode = currentValues.barcode.trim()
      if (!barcode) return 'Barcode is required.'
      if (barcode.length > 50) return 'Barcode must be 50 characters or fewer.'
      const duplicate = products.some((item) => (
        item.id !== product?.id && item.barcode.trim().toLowerCase() === barcode.toLowerCase()
      ))
      if (duplicate) return 'A product with this barcode already exists.'
    }

    if (field === 'name') {
      if (!currentValues.name.trim()) return 'Name is required.'
      if (currentValues.name.trim().length > 150) return 'Name must be 150 characters or fewer.'
    }

    if (field === 'categoryId') {
      if (!currentValues.categoryId) return 'Category is required.'
      if (!categories.some((category) => String(category.id) === currentValues.categoryId)) {
        return 'Select a valid category.'
      }
    }

    if (field === 'supplierId' && currentValues.supplierId
      && !suppliers.some((supplier) => String(supplier.id) === currentValues.supplierId)) {
      return 'Select a valid supplier.'
    }

    if (field === 'costPrice' || field === 'sellingPrice') {
      const price = currentValues[field]
      if (price.trim() === '') return 'Price is required.'
      if (!Number.isFinite(Number(price)) || Number(price) < 0) return 'Price must be a non-negative number.'
    }

    return ''
  }

  function validateForm(currentValues = values) {
    const nextErrors = {}
    ;['barcode', 'name', 'categoryId', 'supplierId', 'costPrice', 'sellingPrice'].forEach((field) => {
      const error = validateField(field, currentValues)
      if (error) nextErrors[field] = error
    })
    return nextErrors
  }

  function updateField(field, value) {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)
    setFormError('')
    if (touched[field]) {
      setErrors((current) => ({ ...current, [field]: validateField(field, nextValues) }))
    }
  }

  function handleBlur(field) {
    setTouched((current) => ({ ...current, [field]: true }))
    setErrors((current) => ({ ...current, [field]: validateField(field) }))
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const hasSupportedExtension = imageExtensions.test(file.name)
    const hasSupportedType = !file.type || imageTypes.includes(file.type)
    const isSupportedType = hasSupportedExtension && hasSupportedType
    if (!isSupportedType) {
      setErrors((current) => ({ ...current, image: 'Choose a JPG, JPEG, PNG, or WebP image.' }))
      event.target.value = ''
      return
    }
    if (file.size > maxImageSize) {
      setErrors((current) => ({ ...current, image: 'Image must be 2 MB or smaller.' }))
      event.target.value = ''
      return
    }

    setImageFile(file)
    setImagePreview({ url: URL.createObjectURL(file) })
    setErrors((current) => ({ ...current, image: '' }))
    setFormError('')
  }

  function removeImage() {
    setImageFile(null)
    setImagePreview(null)
    setValues((current) => ({ ...current, imageUrl: null }))
    setErrors((current) => ({ ...current, image: '' }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateForm()
    setTouched({
      barcode: true,
      name: true,
      categoryId: true,
      supplierId: true,
      costPrice: true,
      sellingPrice: true,
    })
    setErrors(nextErrors)
    setFormError('')
    if (Object.values(nextErrors).some(Boolean)) return

    setIsSaving(true)
    try {
      const imageUrl = imageFile ? await fileToDataUrl(imageFile) : values.imageUrl
      const result = await onSave({
        barcode: values.barcode.trim(),
        name: values.name.trim(),
        categoryId: Number(values.categoryId),
        supplierId: values.supplierId ? Number(values.supplierId) : null,
        costPrice: Number(values.costPrice),
        sellingPrice: Number(values.sellingPrice),
        imageUrl: imageUrl ?? null,
      })
      if (!result.ok) {
        if (result.error?.toLowerCase().includes('barcode')) {
          setErrors((current) => ({ ...current, barcode: result.error }))
        } else {
          setFormError(result.error || 'Could not save product.')
        }
        return
      }

      setValues(getInitialValues(null))
      setImageFile(null)
      setImagePreview(null)
      setErrors({})
      setTouched({})
      onSaved()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not save product.')
    } finally {
      setIsSaving(false)
    }
  }

  function fieldError(field) {
    return errors[field] ? (
      <p id={`product-${field}-error`} role="alert" className="text-sm text-red-600">{errors[field]}</p>
    ) : null
  }

  const previewUrl = imagePreview?.url ?? values.imageUrl

  return (
    <form noValidate onSubmit={handleSubmit} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Input
            label="Barcode"
            name="barcode"
            value={values.barcode}
            maxLength={50}
            required
            onChange={(event) => updateField('barcode', event.target.value)}
            onBlur={() => handleBlur('barcode')}
            aria-invalid={Boolean(errors.barcode)}
            aria-describedby={errors.barcode ? 'product-barcode-error' : undefined}
          />
          {fieldError('barcode')}
        </div>
        <div className="space-y-1.5">
          <Input
            label="Name"
            name="name"
            value={values.name}
            maxLength={150}
            required
            onChange={(event) => updateField('name', event.target.value)}
            onBlur={() => handleBlur('name')}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'product-name-error' : undefined}
          />
          {fieldError('name')}
        </div>
        <div className="space-y-1.5">
          <Select
            label="Category"
            name="categoryId"
            value={values.categoryId}
            required
            onChange={(event) => updateField('categoryId', event.target.value)}
            onBlur={() => handleBlur('categoryId')}
            aria-invalid={Boolean(errors.categoryId)}
            aria-describedby={errors.categoryId ? 'product-categoryId-error' : undefined}
            options={[
              { value: '', label: 'Select a category' },
              ...categories.map((category) => ({ value: String(category.id), label: category.name })),
            ]}
          />
          {fieldError('categoryId')}
        </div>
        <div className="space-y-1.5">
          <Select
            label="Supplier"
            name="supplierId"
            value={values.supplierId}
            onChange={(event) => updateField('supplierId', event.target.value)}
            onBlur={() => handleBlur('supplierId')}
            aria-invalid={Boolean(errors.supplierId)}
            aria-describedby={errors.supplierId ? 'product-supplierId-error' : undefined}
            options={[
              { value: '', label: 'No supplier' },
              ...suppliers.map((supplier) => ({ value: String(supplier.id), label: supplier.name })),
            ]}
          />
          {fieldError('supplierId')}
        </div>
        <div className="space-y-1.5">
          <Input
            label="Cost price"
            name="costPrice"
            type="number"
            min="0"
            step="0.01"
            value={values.costPrice}
            required
            onChange={(event) => updateField('costPrice', event.target.value)}
            onBlur={() => handleBlur('costPrice')}
            aria-invalid={Boolean(errors.costPrice)}
            aria-describedby={errors.costPrice ? 'product-costPrice-error' : undefined}
          />
          {fieldError('costPrice')}
        </div>
        <div className="space-y-1.5">
          <Input
            label="Selling price"
            name="sellingPrice"
            type="number"
            min="0"
            step="0.01"
            value={values.sellingPrice}
            required
            onChange={(event) => updateField('sellingPrice', event.target.value)}
            onBlur={() => handleBlur('sellingPrice')}
            aria-invalid={Boolean(errors.sellingPrice)}
            aria-describedby={errors.sellingPrice ? 'product-sellingPrice-error' : undefined}
          />
          {fieldError('sellingPrice')}
          {values.costPrice !== '' && values.sellingPrice !== ''
            && Number(values.sellingPrice) < Number(values.costPrice)
            && <p className="text-sm text-amber-700">Selling below cost.</p>}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-700">Product image</p>
        {previewUrl ? (
          <div className="flex items-center gap-4">
            <img src={previewUrl} alt="Product preview" className="h-20 w-20 rounded-lg border border-gray-200 object-cover" />
            <div className="space-y-2">
              <label className="inline-flex cursor-pointer items-center rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                Change image
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={handleImageChange}
                />
              </label>
              <Button type="button" variant="subtle" className="px-3 py-2 text-red-600" onClick={removeImage}>
                <X size={16} /> Remove image
              </Button>
            </div>
          </div>
        ) : (
          <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 bg-gray-50 text-sm text-gray-500 hover:bg-gray-100">
            <ImageIcon size={24} className="text-gray-400" />
            <span>Choose an image (JPG, PNG, WebP; up to 2 MB)</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={handleImageChange}
            />
          </label>
        )}
        {fieldError('image')}
      </div>

      {product ? (
        <p className="rounded-lg bg-gray-50 px-3 py-2.5 text-sm text-gray-600">
          <span className="font-medium text-gray-800">Current stock: {product.stock}.</span>
          {' '}Change it from Inventory or Purchases.
        </p>
      ) : (
        <p className="rounded-lg bg-gray-50 px-3 py-2.5 text-sm text-gray-600">
          New products start with 0 stock. Add stock from Inventory or Purchases.
        </p>
      )}
      {formError && <p role="alert" className="text-sm text-red-600">{formError}</p>}

      <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSaving}>Cancel</Button>
        <Button type="submit" disabled={isSaving}>{isSaving ? 'Saving...' : product ? 'Save changes' : 'Add product'}</Button>
      </div>
    </form>
  )
}

export default ProductForm
