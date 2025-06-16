import { ref } from 'vue'

const addProduct = async(products, token) => {
    const response = ref(null)
    const error = ref(null)

    const bearer = "Bearer " + token
    try {
        const reqOptions = {
            method: "POST",
            headers: {"Content-Type":"application/json", "Authorization":bearer},
            body: JSON.stringify({
                Products: products
            })
        }
        // const data = await fetch("http://localhost:5000/services", reqOptions)
        const data = await fetch(process.env.VUE_APP_BACKEND_API + '/api/v1/products/', reqOptions)

        console.log("composables: ", data)
        response.value = await data.json()

    } catch (err) {
        error.value = err
    }
    return { response, error }
}

export default addProduct